package main

import (
	"context"
	"encoding/json"
	"maps"
	"os/exec"
	"regexp"
	"strings"
	"time"
)

// Solo il contenitore isolato appena creato. Nessuna connessione TCP.
func restore(id, path, pass string) error {
	if !regexp.MustCompile("^[0-9a-f]{64}$").MatchString(id) || pass == "" {
		return fail("destinazione")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Minute)
	defer cancel()
	local := func(c context.Context, tool string, args ...string) *exec.Cmd {
		return exec.CommandContext(c, "docker", append([]string{"exec", "-i", "-u", "postgres", id, tool}, args...)...)
	}
	if _, err := verify(ctx, local, path, pass); err != nil {
		return err
	}
	sql := func(q string) *exec.Cmd {
		p := local(ctx, "psql", "-X", "-qAt", "-w", "-v", "ON_ERROR_STOP=1", "-d", "prova")
		p.Stdin = strings.NewReader(q)
		return p
	}
	if local(ctx, "createdb", "prova").Run() != nil {
		return fail("creazione")
	}
	if sql(`CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE ROLE supabase_auth_admin NOLOGIN;
CREATE ROLE recupero NOLOGIN;
CREATE SCHEMA extensions;
CREATE EXTENSION pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION "uuid-ossp" WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO recupero;
GRANT CREATE ON DATABASE prova TO recupero;
DROP SCHEMA public;`).Run() != nil {
		return fail("preparazione")
	}
	p := local(ctx, "pg_restore", "-w", "-d", "prova", "--role=recupero", "--no-owner", "--no-privileges", "--no-tablespaces", "--single-transaction", "--exit-on-error")
	m, err := readArchive(path, pass, p)
	if err != nil {
		return err
	}
	out, err := sql("BEGIN READ ONLY; SET LOCAL search_path=pg_catalog; SET LOCAL row_security=off;\n" + countsSQL).Output()
	if err != nil {
		return err
	}
	return compareRows(m.Rows, string(out))
}

func compareRows(expected map[string]int64, out string) error {
	got := map[string]int64{}
	lines, ok := strings.CutSuffix(out, "FINE\n")
	if !ok || expected["auth.users"] < 1 {
		return fail("incompleto")
	}
	for _, line := range strings.Split(strings.TrimSpace(lines), "\n") {
		var name string
		var n int64
		pair := []any{&name, &n}
		if json.Unmarshal([]byte(line), &pair) != nil || len(pair) != 2 || name == "" {
			return fail("formato")
		}
		if _, dup := got[name]; dup {
			return fail("duplicato")
		}
		got[name] = n
	}
	if !maps.Equal(expected, got) {
		return fail("conteggi")
	}
	return nil
}
