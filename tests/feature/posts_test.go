package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestThePostsIndexListsPosts(t *testing.T) {
	client := tests.New(t)
	client.Create(factories.Post, func(post *models.Post) {
		post.Title = "Hello World"
	})

	client.Get("/posts").
		AssertOK().
		AssertInertia("Posts/Index").
		AssertProp("posts.data.0.title", "Hello World")
}

func TestThePostsIndexIsPaginated(t *testing.T) {
	client := tests.New(t)
	created := client.CreateMany(10, factories.Post)

	client.Get("/posts").
		AssertOK().
		AssertInertia("Posts/Index").
		AssertProp("posts.current_page", 1).
		AssertProp("posts.last_page", 2).
		AssertProp("posts.total", 10).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("posts.data", 9)
		})

	client.Get("/posts?page=2").
		AssertOK().
		AssertInertia("Posts/Index").
		AssertProp("posts.current_page", 2).
		AssertProp("posts.data.0.id", created[0].ID).
		AssertInertiaMatches(func(props *webtest.JSON) {
			props.Count("posts.data", 1)
		})
}

func TestUsersCanCreateAPostWithACover(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))

	response := client.Upload("/posts", url.Values{
		"title": {"Hello World"},
		"body":  {"First post body."},
	}, webtest.FakeImage("cover", "cover.png", 640, 480))

	post, err := model.Query[models.Post]().WhereEq("title", "Hello World").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	response.AssertRedirect(fmt.Sprintf("/posts/%d", post.ID)).
		AssertInertia("Posts/Show").
		AssertFlash("toast", "Post created.")

	client.AssertDatabaseHas("posts", db.Values{
		"id":    post.ID,
		"title": "Hello World",
	})

	if post.ImagePath == nil {
		t.Fatal("expected the post to store its cover")
	}

	client.Disk("public").AssertExists(*post.ImagePath)
}

func TestCreatingAPostValidatesItsInput(t *testing.T) {
	client := tests.New(t)

	client.Post("/posts", url.Values{}).
		AssertInvalid("title").
		AssertInvalid("body").
		AssertInvalid("cover")
}

func TestUsersCanUpdateAPostAndReplaceItsCover(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))

	client.Upload("/posts", url.Values{
		"title": {"Before"},
		"body":  {"Old body."},
	}, webtest.FakeImage("cover", "before.png", 320, 240))

	post, err := model.Query[models.Post]().WhereEq("title", "Before").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	previous := *post.ImagePath

	client.Upload(fmt.Sprintf("/posts/%d", post.ID), url.Values{
		"_method": {"put"},
		"title":   {"After"},
		"body":    {"New body."},
	}, webtest.FakeImage("cover", "after.png", 640, 480)).AssertRedirect("/posts")

	updated, err := model.Find[models.Post](client.Context(), post.ID)
	if err != nil {
		t.Fatal(err)
	}

	if updated.Title != "After" || updated.Body != "New body." {
		t.Fatalf("expected the post to be updated, got %q / %q", updated.Title, updated.Body)
	}

	if updated.ImagePath == nil || *updated.ImagePath == previous {
		t.Fatal("expected the cover to be replaced")
	}

	client.Disk("public").AssertMissing(previous)
	client.Disk("public").AssertExists(*updated.ImagePath)
}

func TestUsersCanDeleteAPostAndItsCover(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))

	client.Upload("/posts", url.Values{
		"title": {"Hello World"},
		"body":  {"First post body."},
	}, webtest.FakeImage("cover", "cover.png", 640, 480))

	post, err := model.Query[models.Post]().WhereEq("title", "Hello World").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}

	cover := *post.ImagePath

	client.Delete(fmt.Sprintf("/posts/%d", post.ID)).AssertRedirect("/posts")

	client.AssertModelMissing(&post)
	client.Disk("public").AssertMissing(cover)
}
