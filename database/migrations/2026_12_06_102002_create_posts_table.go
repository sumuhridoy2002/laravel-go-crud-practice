package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPostsTable(ctx context.Context) error {
	return schema.Create(ctx, "posts", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
		table.Text("body")
		table.String("image_path").Nullable()
		table.Timestamps()

		table.Index("created_at")
	})
}
