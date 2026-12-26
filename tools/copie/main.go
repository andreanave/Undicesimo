package main

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

func main() {
	db, pass := os.Getenv("UNDICESIMO_DB_PASSWORD"), os.Getenv("BACKUP_PASSWORD")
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
			p.Env = append(p.Env, "PGHOST=aws-1-eu-west-1.pooler.supabase.com", "PGPORT=5432", "PGDATABASE=postgres", "PGUSER="+user, "PGPASSWORD="+db, "PGSSLMODE=verify-full", "PGSSLROOTCERT="+ca, "PGGSSENCMODE=disable", "PGCONNECT_TIMEOUT=20", "PGOPTIONS=-c default_transaction_read_only=on -c statement_timeout=180000")
		}
		return p
	}
	if _, err := makeBackup(ctx, run, dir, pass, func(string) {}); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println("Archivio cifrato verificato in locale.")
}
