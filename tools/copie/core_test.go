package main

import (
	"context"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

func TestCopia(t *testing.T) {
	if os.Getenv("TEST_SINTETICO") != "1" {
		t.Skip("Richiede il contenitore locale temporaneo")
	}
	ctx := context.Background()
	run := func(c context.Context, tool string, args ...string) *exec.Cmd {
		return exec.CommandContext(c, "docker", append([]string{"exec", "-i", "-e", "PGUSER=postgres", "-e", "PGOPTIONS=-c default_transaction_read_only=on", "undicesimo-copia-test", tool}, args...)...)
	}
	dir := t.TempDir()
	pass := strings.Repeat("prova", 6)
	_, e := makeBackup(ctx, run, dir, pass, func(string) {})
	if e != nil {
		t.Fatal(e)
	}
	files, _ := filepath.Glob(dir + "/*")
	if len(files) != 1 || !strings.HasSuffix(files[0], ".tar.age") {
		t.Fatal("File inatteso")
	}
	m, e := verify(ctx, run, files[0], pass)
	if e != nil || m.Rows["spogliatoio.gol"] != 15000 || m.Rows["auth.users"] != 1 {
		t.Fatal("Conteggi")
	}
	tmp := t.TempDir()
	if exec.Command("go", "build", "-o", filepath.Join(tmp, "copia"), ".").Run() != nil {
		t.Fatal("build")
	}
	if os.Mkdir(filepath.Join(tmp, "copie"), 0700) != nil || os.Link(files[0], filepath.Join(tmp, "copie", "rilettura.age")) != nil {
		t.Fatal("file")
	}
	cmd := exec.Command("bash", "ripristina.sh")
	cmd.Env = append(os.Environ(), "RUNNER_TEMP="+tmp, "BACKUP_PASSWORD="+pass, "GITHUB_EVENT_NAME=workflow_dispatch")
	if cmd.Run() != nil {
		t.Fatal("ripristino")
	}
	if _, e = verify(ctx, run, files[0], "errata"); e == nil {
		t.Fatal("Password errata accettata")
	}
	os.Truncate(files[0], 100)
	if _, e = verify(ctx, run, files[0], pass); e == nil {
		t.Fatal("Copia tronca accettata")
	}
}

func TestConnessione(t *testing.T) {
	raw := "postgresql://" + user + ":esempio%40x@" + pooler + ":5432/postgres"
	if password(raw) != "esempio@x" {
		t.Fatal("URI non letto")
	}
	for _, bad := range []string{strings.Replace(raw, project, "esempio", 1), strings.Replace(raw, "5432", "6543", 1), strings.Replace(raw, pooler, "altro.example", 1), raw + "?sslmode=disable", raw + "#altro"} {
		if password(bad) != "" {
			t.Fatal("URI non valido accettato")
		}
	}
}
func TestConteggi(t *testing.T) {
	m := map[string]int64{"auth.users": 1, "public.t": 0}
	for _, s := range []string{"[\"auth.users\",1]\n", "[\"auth.users\",1]\n[\"public.t\",2]\n"} {
		if compareRows(m, s+"FINE\n") == nil {
			t.Fatal("discrepanza ignorata")
		}
	}
}
