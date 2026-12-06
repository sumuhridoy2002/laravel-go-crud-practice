package feature_test

import (
	"cmp"
	"testing"

	laravel "go.laravel.com"

	"app/tests"
	"app/version"
)

func TestTheAPIReportsLaravelsVersion(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/version").AssertOK().AssertJSON(map[string]string{
		"laravel": laravel.Version,
		"module":  cmp.Or(version.Module(), laravel.Version),
	})
}
