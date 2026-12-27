package main

import (
	"context"
	"fmt"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

const pooler = "aws-1-eu-west-1.pooler.supabase.com"

func password(raw string) string {
	u, err := url.Parse(raw)
	if err != nil || u.User == nil || u.User.Username() != user || u.Host != pooler+":5432" || u.Path != "/postgres" || u.RawQuery != "" || u.Fragment != "" || (u.Scheme != "postgresql" && u.Scheme != "postgres") {
		return ""
	}
	v, ok := u.User.Password()
	if !ok || v == "[YOUR-PASSWORD]" || strings.ContainsAny(v, "\r\n\x00") {
		return ""
	}
	return v
}
func main() {
	if len(os.Args) > 1 {
		if len(os.Args) != 3 || os.Args[1] != "restore" || restore(os.Args[2], filepath.Join(os.Getenv("RUNNER_TEMP"), "copie", "rilettura.age"), os.Getenv("BACKUP_PASSWORD")) != nil {
			os.Exit(1)
		}
		return
	}
	db, pass := password(os.Getenv("UNDICESIMO_DB_URL")), os.Getenv("BACKUP_PASSWORD")
	dir, ca := os.Getenv("COPY_DIR"), os.Getenv("PGSSLROOTCERT")
	if len([]rune(strings.TrimSpace(pass))) < 24 || db == "" || pass == db || !filepath.IsAbs(dir) || !filepath.IsAbs(ca) {
		fmt.Fprintln(os.Stderr, "Configurazione incompleta")
		os.Exit(1)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 8*time.Minute)
	defer cancel()
	run := func(c context.Context, tool string, args ...string) *exec.Cmd {
		p := exec.CommandContext(c, "/usr/lib/postgresql/17/bin/"+tool, args...)
		p.Env = []string{"LC_ALL=C", "PGCLIENTENCODING=UTF8"}
		if tool != "pg_restore" {
			p.Env = append(p.Env, "PGHOST="+pooler, "PGPORT=5432", "PGDATABASE=postgres", "PGUSER="+user, "PGPASSWORD="+db, "PGSSLMODE=verify-full", "PGSSLROOTCERT="+ca, "PGGSSENCMODE=disable", "PGCONNECT_TIMEOUT=20", "PGOPTIONS=-c default_transaction_read_only=on -c statement_timeout=180000")
		}
		return p
	}
	if _, err := makeBackup(ctx, run, dir, pass, func(string) {}); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("Archivio cifrato verificato in locale.")
}
