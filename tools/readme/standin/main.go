// Command standin is the made-up website that PathFinder scans in the README's pictures.
//
// It listens on this machine only and every answer is written in this file: no file is read, nothing is stored and
// nothing is sent anywhere else. A redirect always leads to another path of the same stand-in.
//
//	go run ./tools/readme/standin              the site, on 127.0.0.1:18080
//	go run ./tools/readme/standin -catchall    the same site, but every unknown path answers 200 with one and the same page,
//	                                           as sites with a "soft 404" page do
package main

import (
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"strings"
	"sync/atomic"
)

type answer struct {
	status int
	to     string // where a redirect leads
	body   string
}

func page(title, text string) string {
	return fmt.Sprintf("<!doctype html>\n<title>%s - Stand-in Ltd</title>\n<h1>%s</h1>\n<p>%s</p>\n<p>This site is made up. PathFinder scans it for the pictures in its README.</p>\n", title, title, text)
}

func site() map[string]answer {
	s := map[string]answer{"/": {200, "", page("Home", "Welcome to the stand-in.")}}

	// folders: the name without a slash moves to the name with one, as web servers do
	for _, d := range []string{"admin", "api", "docs", "backup", "uploads", "images", "files", "static", "downloads", "blog"} {
		s["/"+d] = answer{301, "/" + d + "/", ""}
		s["/"+d+"/"] = answer{200, "", page(d, "The folder "+d+", with "+fmt.Sprint(len(d)*7)+" things in it.")}
	}
	// plain pages
	for _, p := range []string{"login", "dashboard", "robots.txt", "sitemap.xml", "config", "css", "js", "status", "health", "metrics",
		"favicon.ico", "about", "contact", "search", "news", "assets", "help", "support", "privacy", "terms", "users", "logs", "reports",
		"account", "profile", "settings", "swagger", "graphql", "changelog", "signup", "webmail", "api/v1"} {
		s["/"+p] = answer{200, "", page(p, "The page "+p+". "+strings.Repeat("Lorem ipsum. ", len(p)))}
	}
	// redirects, some of them more than one step long
	s["/old"] = answer{301, "/legacy", ""}
	s["/legacy"] = answer{302, "/blog/", ""}
	s["/signin"] = answer{302, "/login", ""}
	s["/register"] = answer{302, "/signup", ""}
	s["/home"] = answer{301, "/", ""}
	s["/mail"] = answer{302, "/webmail", ""}
	s["/intranet"] = answer{302, "/portal", ""}
	s["/portal"] = answer{302, "/sso", ""}
	s["/sso"] = answer{302, "/auth", ""}
	s["/api/v2"] = answer{301, "/api/v1", ""}
	// closed doors
	for _, p := range []string{"auth", "manager", "phpmyadmin", "console", "billing"} {
		s["/"+p] = answer{401, "", "401 sign in first\n"}
	}
	for _, p := range []string{"server-status", "private", "internal", ".git", ".env", "secret", "cgi-bin", "staging"} {
		s["/"+p] = answer{403, "", "403 not for you\n"}
	}
	for _, p := range []string{"debug", "export"} {
		s["/"+p] = answer{500, "", "500 something broke\n"}
	}
	// one level down, for scans that go into the folders they find
	for _, p := range []string{"admin/login", "admin/dashboard", "api/users", "api/status", "api/health", "api/v1/users", "api/v1/status",
		"docs/api", "docs/changelog", "docs/help", "files/reports", "blog/news", "downloads/files"} {
		s["/"+p] = answer{200, "", page(p, "The page "+p+". "+strings.Repeat("Dolor sit amet. ", len(p)))}
	}
	for _, p := range []string{"admin/users", "admin/config", "admin/logs", "backup/db", "backup/config", "uploads/private"} {
		s["/"+p] = answer{403, "", "403 not for you\n"}
	}
	s["/admin/old"] = answer{302, "/admin/login", ""}
	return s
}

func main() {
	addr := flag.String("addr", "127.0.0.1:18080", "where to listen; this machine only")
	catchall := flag.Bool("catchall", false, "answer 200 with one and the same page for every unknown path")
	flag.Parse()

	host, _, err := net.SplitHostPort(*addr)
	if err != nil {
		log.Fatal(err)
	}
	if ip := net.ParseIP(host); ip == nil || !ip.IsLoopback() {
		log.Fatalf("the stand-in listens on this machine only, not on %q", host)
	}

	answers := site()
	soft := page("Nothing here", "We could not find that page, but here is a friendly one instead.")
	var asked atomic.Int64 // how many paths have been asked for; the recorder reads it to know when a scan has ended
	handler := func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Server", "standin")
		if r.URL.Path == "/__standin/asked" {
			fmt.Fprint(w, asked.Load())
			return
		}
		asked.Add(1)
		a, ok := answers[r.URL.Path]
		switch {
		case !ok && *catchall:
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			fmt.Fprint(w, soft)
		case !ok:
			http.Error(w, "404 nothing here", http.StatusNotFound)
		case a.to != "":
			w.Header().Set("Location", a.to)
			w.WriteHeader(a.status)
		default:
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.WriteHeader(a.status)
			fmt.Fprint(w, a.body)
		}
	}
	log.Printf("stand-in on http://%s (catchall=%v, %d paths)", *addr, *catchall, len(answers))
	log.Fatal(http.ListenAndServe(*addr, http.HandlerFunc(handler)))
}
