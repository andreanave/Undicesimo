package main

import (
	"archive/tar"
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"filippo.io/age"
	"fmt"
	"io"

	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

const project = "egbpvonalftduboqujfa"
const user = "postgres." + project

type command func(context.Context, string, ...string) *exec.Cmd
type manifest struct {
	Project string
	UTC     string
	Rows    map[string]int64
	Roles   string
}

var fail = errors.New

const query = `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path=pg_catalog;
SET LOCAL row_security=off;
SELECT current_setting('transaction_read_only'),current_database(),current_user,pg_export_snapshot();
` + countsSQL

const countsSQL = `SELECT format('SELECT json_build_array(%L,count(*)) FROM %I.%I;',schemaname||'.'||tablename,schemaname,tablename)
FROM pg_tables WHERE schemaname IN ('auth','spogliatoio','public') ORDER BY schemaname,tablename
\gexec
\echo FINE
`

func collect(ctx context.Context, run command, status func(string)) (manifest, []byte, error) {
	m := manifest{project, time.Now().UTC().Format(time.RFC3339), map[string]int64{}, "Ruoli senza password"}
	p := run(ctx, "psql", "-X", "-qAt", "-w", "-v", "ON_ERROR_STOP=1")
	var diag bytes.Buffer
	p.Stderr = &diag
	in, err := p.StdinPipe()
	if err != nil {
		return m, nil, fail("Avvio impossibile.")
	}
	out, _ := p.StdoutPipe()
	if p.Start() != nil {
		return m, nil, fail("Impossibile avviare psql.")
	}
	defer func() {
		if p.ProcessState == nil {
			in.Close()
			p.Wait()
		}
	}()
	io.WriteString(in, query)
	lines := bufio.NewScanner(out)
	if !lines.Scan() {
		in.Close()
		p.Wait()
		return m, nil, fail("Connessione o snapshot non disponibile.")
	}
	row := strings.Split(lines.Text(), "|")
	if len(row) != 4 || row[0] != "on" || row[1] != "postgres" || row[2] != "postgres" || !regexp.MustCompile("^[A-Fa-f0-9-]+$").MatchString(row[3]) {
		return m, nil, fail("Sessione non conforme. Copia interrotta.")
	}
	done := false
	for lines.Scan() {
		if lines.Text() == "FINE" {
			done = true
			break
		}
		var key string
		var count int64
		v := []any{&key, &count}
		if json.Unmarshal(lines.Bytes(), &v) != nil || key == "" {
			return m, nil, fail("Conteggi non leggibili.")
		}
		m.Rows[key] = count
	}
	ok := false
	for k := range m.Rows {
		if strings.HasPrefix(k, "spogliatoio.") {
			ok = true
		}
	}
	if !done || !ok || m.Rows["auth.users"] == 0 {
		return m, nil, fail("Conteggi incompleti o accesso negato. Nessuna copia salvata.")
	}
	status("Lettura di dati e account in modalità sola lettura…")
	d := run(ctx, "pg_dump", "-w", "-Fc", "-b", "--strict-names", "-n", "public", "-n", "auth", "-n", "spogliatoio", "--snapshot="+row[3])
	data, e := d.Output()
	if e != nil || !bytes.HasPrefix(data, []byte("PGDMP")) {
		return m, nil, fail("Esportazione incompleta. Controlla i permessi di lettura e la versione PostgreSQL.")
	}
	io.WriteString(in, "ROLLBACK;\n\\q\n")
	return m, data, nil
}
func pack(path, pass string, m manifest, dump, roles []byte) error {
	recipient, e := age.NewScryptRecipient(pass)
	if e != nil {
		return e
	}
	f, e := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_EXCL, 0600)
	if e != nil {
		return e
	}
	defer f.Close()
	w, e := age.Encrypt(f, recipient)
	if e != nil {
		return e
	}
	t := tar.NewWriter(w)
	j, _ := json.MarshalIndent(m, "", "  ")
	for _, part := range []struct {
		name string
		data []byte
	}{{"conteggi.json", j}, {"ruoli.sql", roles}, {"undicesimo.dump", dump}} {
		if e = t.WriteHeader(&tar.Header{Name: part.name, Mode: 0600, Size: int64(len(part.data))}); e != nil {
			return e
		}
		if _, e = t.Write(part.data); e != nil {
			return e
		}
	}
	if e = t.Close(); e != nil {
		return e
	}
	if e = w.Close(); e != nil {
		return e
	}
	if e = f.Sync(); e != nil {
		return e
	}
	return f.Close()
}
func verify(ctx context.Context, run command, path, pass string) (manifest, error) {
	return readArchive(path, pass, run(ctx, "pg_restore", "--file=-", "--no-owner", "--no-privileges"))
}
func readArchive(path, pass string, p *exec.Cmd) (manifest, error) {
	var m manifest
	f, e := os.Open(path)
	if e != nil {
		return m, e
	}
	defer f.Close()
	key, e := age.NewScryptIdentity(pass)
	if e != nil {
		return m, e
	}
	key.SetMaxWorkFactor(19)
	r, e := age.Decrypt(f, key)
	if e != nil {
		return m, e
	}
	t := tar.NewReader(r)
	for _, name := range []string{"conteggi.json", "ruoli.sql", "undicesimo.dump"} {
		h, e := t.Next()
		if e != nil || h.Name != name || h.Size < 1 {
			return m, fail("Archivio incompleto")
		}
		switch name {
		case "conteggi.json":
			if json.NewDecoder(t).Decode(&m) != nil || m.Project != project || len(m.Rows) == 0 {
				return m, fail("Dati mancanti")
			}
		case "undicesimo.dump":

			p.Stdin = t
			p.Stdout = io.Discard
			if p.Run() != nil {
				return m, fail("Dump non leggibile")
			}
		}
	}
	if _, e = t.Next(); e != io.EOF {
		return m, fail("Formato inatteso")
	}
	_, e = io.Copy(io.Discard, r)
	return m, e
}
func makeBackup(ctx context.Context, run command, dir, pass string, status func(string)) (string, error) {
	m, dump, e := collect(ctx, run, status)
	if e != nil {
		return "", e
	}
	roles, e := run(ctx, "pg_dumpall", "--roles-only", "--no-role-passwords", "-w", "-l", "postgres").Output()
	if e != nil || len(roles) == 0 {
		return "", fail("Lettura ruoli non riuscita. Copia interrotta.")
	}
	status("Cifratura e verifica della copia locale…")
	if os.MkdirAll(dir, 0700) != nil {
		return "", fail("Cartella locale non disponibile.")
	}
	path := filepath.Join(dir, time.Now().Format("20060102-150405")+".tar.age")
	temp := path + ".part"
	if _, e := os.Lstat(temp); !os.IsNotExist(e) {
		return "", fail("Riprovare tra qualche secondo.")
	}
	defer os.Remove(temp)
	if pack(temp, pass, m, dump, roles) != nil {
		return "", fail("Scrittura non riuscita. Controlla lo spazio disponibile.")
	}
	if _, e = verify(ctx, run, temp, pass); e != nil {
		return "", fail("Verifica archivio fallita. Nessuna copia confermata.")
	}
	if _, e = os.Lstat(path); !os.IsNotExist(e) || os.Rename(temp, path) != nil {
		return "", fail("Salvataggio non riuscito.")
	}
	return fmt.Sprintf("Copia cifrata verificata · %d tabelle.\n%s\nRipristino locale ancora da eseguire.", len(m.Rows), path), nil
}

// Mostra soltanto messaggi predefiniti. Nessun dettaglio del server viene scritto su disco.
