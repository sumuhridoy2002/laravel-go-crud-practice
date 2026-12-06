package posts

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

const (
	coverDirectory = "covers"
	coverMaxKB     = 2048
	postsPerPage   = 9
)

type PostView struct {
	ID        int64  `json:"id"`
	Title     string `json:"title"`
	Body      string `json:"body"`
	ImageURL  string `json:"image_url"`
	CreatedAt string `json:"created_at"`
}

type StorePost struct {
	Title string      `json:"title"`
	Body  string      `json:"body"`
	Cover *web.Upload `json:"cover"`
}

func (f *StorePost) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Body, rule.Required),
		rule.Field(&f.Cover, rule.Required, rule.Image, rule.Max(coverMaxKB)),
	)
}

type UpdatePost struct {
	Title string      `json:"title"`
	Body  string      `json:"body"`
	Cover *web.Upload `json:"cover"`
}

func (f *UpdatePost) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Body, rule.Required),
		rule.Field(&f.Cover, rule.Image, rule.Max(coverMaxKB)),
	)
}

func Index(r *web.Request) *web.Response {
	posts, err := model.Query[models.Post]().Latest("created_at").OrderByDesc("id").Paginate(r, r.Page(postsPerPage))
	if err != nil {
		return web.Fail(err)
	}

	views := posts.Map(func(post models.Post) PostView {
		return viewForList(r, &post)
	})

	return inertia.Render("Posts/Index", inertia.Props{"posts": views})
}

func Show(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	view, err := viewOf(r, &post)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Show", inertia.Props{"post": view})
}

func Create(*web.Request) *web.Response {
	return inertia.Render("Posts/Create")
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StorePost]()
	if err != nil {
		return web.Fail(err)
	}

	disk := storage.Use("public")

	cover, err := form.Cover.Store(r, disk, coverDirectory)
	if err != nil {
		return web.Fail(err)
	}

	post := models.Post{Title: form.Title, Body: form.Body, ImagePath: &cover}
	if err := model.Create(r, &post); err != nil {
		_ = disk.Delete(r, cover)

		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Post created.")

	return web.RedirectRoute("posts.show", "post", &post)
}

func Edit(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	view, err := viewOf(r, &post)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Posts/Edit", inertia.Props{"post": view})
}

func Update(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdatePost]()
	if err != nil {
		return web.Fail(err)
	}

	disk := storage.Use("public")
	values := db.Values{"title": form.Title, "body": form.Body}

	var storedCover string
	if form.Cover != nil {
		storedCover, err = form.Cover.Store(r, disk, coverDirectory)
		if err != nil {
			return web.Fail(err)
		}

		values["image_path"] = storedCover
	}

	previousCover := ""
	if post.ImagePath != nil {
		previousCover = *post.ImagePath
	}

	if err := model.Update(r, &post, values); err != nil {
		if storedCover != "" {
			_ = disk.Delete(r, storedCover)
		}

		return web.Fail(err)
	}

	if storedCover != "" && previousCover != "" {
		_ = disk.Delete(r, previousCover)
	}

	inertia.Flash(r, "toast", "Post updated.")

	return web.RedirectRoute("posts.index")
}

func Destroy(r *web.Request) *web.Response {
	post, err := model.FromRoute[models.Post](r, "post")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &post); err != nil {
		return web.Fail(err)
	}

	if post.ImagePath != nil {
		_ = storage.Use("public").Delete(r, *post.ImagePath)
	}

	inertia.Flash(r, "toast", "Post deleted.")

	return web.RedirectRoute("posts.index")
}

func viewForList(r *web.Request, post *models.Post) PostView {
	view, err := viewOf(r, post)
	if err != nil {
		return PostView{
			ID:        post.ID,
			Title:     post.Title,
			Body:      post.Body,
			CreatedAt: post.CreatedAt.Format("Jan 2, 2006"),
		}
	}

	return view
}

func viewOf(r *web.Request, post *models.Post) (PostView, error) {
	imageURL := ""
	if post.ImagePath != nil {
		link, err := storage.Use("public").URL(r, *post.ImagePath)
		if err != nil {
			return PostView{}, err
		}

		imageURL = link
	}

	return PostView{
		ID:        post.ID,
		Title:     post.Title,
		Body:      post.Body,
		ImageURL:  imageURL,
		CreatedAt: post.CreatedAt.Format("Jan 2, 2006"),
	}, nil
}
