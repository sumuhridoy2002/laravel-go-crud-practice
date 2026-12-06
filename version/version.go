// Package version reports the version of the installed Laravel for Go module.
package version

import "runtime/debug"

const modulePath = "go.laravel.com"

// Module returns the version of the go.laravel.com module this application was
// built with, such as "v0.2.0". It returns an empty string when build
// information is unavailable.
func Module() string {
	info, ok := debug.ReadBuildInfo()
	if !ok {
		return ""
	}

	if info.Main.Path == modulePath {
		return info.Main.Version
	}

	for _, dep := range info.Deps {
		if dep.Path != modulePath {
			continue
		}

		if dep.Replace != nil {
			return dep.Replace.Version
		}

		return dep.Version
	}

	return ""
}
