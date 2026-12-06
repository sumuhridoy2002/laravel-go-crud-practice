package welcome

import (
	"cmp"

	laravel "go.laravel.com"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/version"
)

func Show(r *web.Request) *web.Response {
	return inertia.Render("Welcome", inertia.Props{
		"laravelVersion": laravel.Version,
		"moduleVersion":  cmp.Or(version.Module(), laravel.Version),
	})
}
