package feature_test

import (
	"cmp"
	"testing"

	laravel "go.laravel.com"

	"app/tests"
	"app/version"
)

func TestTheWelcomePageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").
		AssertOK().
		AssertInertia("Welcome").
		AssertProp("laravelVersion", laravel.Version).
		AssertProp("moduleVersion", cmp.Or(version.Module(), laravel.Version))
}
