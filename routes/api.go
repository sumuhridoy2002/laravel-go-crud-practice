package routes

import (
	"cmp"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	appversion "app/version"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{
		"laravel": laravel.Version,
		"module":  cmp.Or(appversion.Module(), laravel.Version),
	})
}
