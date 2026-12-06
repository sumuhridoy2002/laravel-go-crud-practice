export interface BuildNote {
    code?: string;
    text: string;
}

export interface BuildStep {
    number: string;
    title: string;
    file: string;
    summary: string;
    code?: string;
    notes: BuildNote[];
}

export const buildSteps: BuildStep[] = [
    {
        number: '01',
        title: 'Database schema',
        file: 'database/migrations/2026_12_06_102002_create_posts_table.go',
        summary: 'প্রথমে টেবিলের আকৃতি ঠিক করি — কোন column, কোনটা nullable, আর কোন index দরকার।',
        code: `table.ID()
table.String("title")
table.Text("body")
table.String("image_path").Nullable()
table.Timestamps()
table.Index("created_at")`,
        notes: [
            { code: 'table.ID()', text: 'বড় integer primary key, নিজে থেকে বাড়ে (PostgreSQL bigserial)।' },
            { code: 'table.String("title")', text: 'ছোট text column (VARCHAR), title-এর জন্য যথেষ্ট।' },
            { code: 'table.Text("body")', text: 'লম্বা লেখার জন্য text; length limit নেই।' },
            { code: '.Nullable()', text: 'ছবি না থাকলে NULL রাখা যায়; Go-তে এটি *string হয়ে nil হয়।' },
            { code: 'table.Timestamps()', text: 'created_at আর updated_at Laravel নিজেই ভরে দেয়।' },
            {
                code: 'table.Index("created_at")',
                text: 'নতুন পোস্ট আগে দেখানোর sort দ্রুত করে; pagination-এ প্রতি page-এ এই order লাগে।',
            },
        ],
    },
    {
        number: '02',
        title: 'Model',
        file: 'models/post.go',
        summary: 'DB row-কে Go-তে represent করার plain struct — কোনো hidden magic নেই।',
        code: `type Post struct {
    ID        int64     \`json:"id"\`
    Title     string    \`json:"title"\`
    Body      string    \`json:"body"\`
    ImagePath *string   \`json:"image_path"\`
    CreatedAt time.Time \`json:"created_at"\`
    UpdatedAt time.Time \`json:"updated_at"\`
}`,
        notes: [
            {
                code: 'type Post struct',
                text: 'প্রতিটা field DB column-এর সাথে মেলে; ORM-এর বদলে সরল struct।',
            },
            { code: 'json:"id"', text: 'JSON/Inertia-তে নাম ঠিক রাখে; client শুধু এগুলোই দেখে।' },
            { code: 'ImagePath *string', text: 'nullable column; nil মানে cover নেই।' },
            { code: 'time.Time', text: 'timestamp DB থেকে সময় হিসেবে scan হয়; পরে format করে UI-তে পাঠাই।' },
            {
                code: 'db tag নেই',
                text: 'field নাম থেকে snake_case column অনুমান হয় (ImagePath → image_path)।',
            },
        ],
    },
    {
        number: '03',
        title: 'Validation',
        file: 'handlers/posts/posts.go',
        summary: 'Client যা পাঠায় তা সরাসরি model-এ নয় — আলাদা input struct + rules।',
        code: `type StorePost struct {
    Title string      \`json:"title"\`
    Body  string      \`json:"body"\`
    Cover *web.Upload \`json:"cover"\`
}

func (f *StorePost) Rules() validation.Rules {
    return validation.For(f,
        rule.Field(&f.Title, rule.Required, rule.Max(255)),
        rule.Field(&f.Body, rule.Required),
        rule.Field(&f.Cover, rule.Required, rule.Image, rule.Max(2048)),
    )
}`,
        notes: [
            {
                code: 'StorePost',
                text: 'শুধু যে field user দিতে পারবে; id/image_path inject করার সুযোগ নেই।',
            },
            { code: '*web.Upload', text: 'multipart file; না পাঠালে nil।' },
            { code: 'rule.Required', text: 'title, body, cover — create-এ তিনটাই লাগবে।' },
            { code: 'rule.Max(255)', text: 'title-এর সর্বোচ্চ length।' },
            {
                code: 'rule.Image',
                text: 'file-এর bytes পড়ে যাচাই করে, নাম নয় — renamed executable reject হয়।',
            },
            { code: 'rule.Max(2048)', text: 'সর্বোচ্চ 2048 KB = 2 MB।' },
            {
                code: 'Update-এ Required নেই',
                text: 'নতুন cover না দিলে পুরোনো ছবিটাই থেকে যায়।',
            },
        ],
    },
    {
        number: '04',
        title: 'Create flow',
        file: 'handlers/posts/posts.go · Store',
        summary: 'Create request-এর পুরো যাত্রা: validate → file save → DB → flash → redirect।',
        code: `form, err := r.Validate[StorePost]()
if err != nil {
    return web.Fail(err)
}

disk := storage.Use("public")
cover, err := form.Cover.Store(r, disk, "covers")
if err != nil {
    return web.Fail(err)
}

post := models.Post{Title: form.Title, Body: form.Body, ImagePath: &cover}
if err := model.Create(r, &post); err != nil {
    _ = disk.Delete(r, cover)
    return web.Fail(err)
}

inertia.Flash(r, "toast", "Post created.")
return web.RedirectRoute("posts.show", "post", &post)`,
        notes: [
            {
                code: 'r.Validate[StorePost]()',
                text: 'rules চালায়; fail করলে form-এ ফেরত + errors।',
            },
            {
                code: 'storage.Use("public")',
                text: 'storage/app/public ডিস্ক; ফাইল পাওয়া যায় /storage/... URL-এ।',
            },
            {
                code: 'form.Cover.Store(...)',
                text: 'random নাম + file-এর bytes দেখে extension ঠিক করে; path return করে।',
            },
            {
                code: 'models.Post{...}',
                text: 'শুধু allowed value copy — mass assignment বন্ধ।',
            },
            { code: 'model.Create', text: 'INSERT করে ID/timestamps struct-এ বসিয়ে দেয়।' },
            {
                code: 'disk.Delete on error',
                text: 'DB fail হলে তোলা ছবিটা মুছে ফেলি — orphan file থাকে না।',
            },
            { code: 'inertia.Flash', text: 'পরের পেজে Post created. toast দেখায়।' },
            {
                code: 'RedirectRoute',
                text: 'PRG pattern — browser refresh-এ duplicate post হয় না।',
            },
        ],
    },
    {
        number: '05',
        title: 'Update & delete',
        file: 'handlers/posts/posts.go · Update / Destroy',
        summary: 'Update-এ ছবি বদলানো ও পুরোনো ফাইল মোছা; Delete-এ row + file দুটোই পরিষ্কার হয়।',
        code: `previousCover := ""
if post.ImagePath != nil {
    previousCover = *post.ImagePath
}

values := db.Values{"title": form.Title, "body": form.Body}
if form.Cover != nil {
    storedCover, err = form.Cover.Store(r, disk, "covers")
    values["image_path"] = storedCover
}

if err := model.Update(r, &post, values); err != nil {
    if storedCover != "" {
        _ = disk.Delete(r, storedCover)
    }
    return web.Fail(err)
}

if storedCover != "" && previousCover != "" {
    _ = disk.Delete(r, previousCover)
}`,
        notes: [
            {
                code: 'previousCover',
                text: 'model.Update সফল হলে struct reload হয়; তাই পুরোনো path আগেই রাখি।',
            },
            { code: 'db.Values', text: 'শুধু যেসব column বদলাবে সেগুলোই UPDATE হয়।' },
            {
                code: 'form.Cover != nil',
                text: 'নতুন ছবি দিলেই path update; না দিলে পুরোনোটা অটুট থাকে।',
            },
            {
                code: 'failure cleanup',
                text: 'DB update fail করলে নতুন file মুছে ফেলা হয়।',
            },
            {
                code: 'success cleanup',
                text: 'DB update সফল হলে পুরোনো cover disk থেকে যায় না।',
            },
            {
                code: 'Destroy',
                text: 'আগে row delete, পরে file delete — UI আর ডেটা একসাথে পরিষ্কার।',
            },
        ],
    },
    {
        number: '06',
        title: 'Routes',
        file: 'routes/web.go',
        summary: 'Resource route একসাথে সাতটা CRUD endpoint বানায় — নাম আর {post} parameter সহ।',
        code: `route.Resource("posts", routing.Resource{
    Index:   posts.Index,
    Show:    posts.Show,
    Create:  posts.Create,
    Store:   posts.Store,
    Edit:    posts.Edit,
    Update:  posts.Update,
    Destroy: posts.Destroy,
})`,
        notes: [
            {
                code: 'route.Resource',
                text: 'Index/Show/Create/Store/Edit/Update/Destroy — সাতটা route এক কলে।',
            },
            {
                code: 'posts.index',
                text: 'নাম নিজে থেকে তৈরি; redirect আর link-এ এই নামই ব্যবহার করি।',
            },
            {
                code: 'model.FromRoute',
                text: 'handler-এ {post} থেকে row খুঁজে; না পেলে automatic 404।',
            },
            {
                code: 'PUT/PATCH & DELETE',
                text: 'Inertia আসল method পাঠায়; browser form-এর মতো _method দরকার হয় না।',
            },
        ],
    },
    {
        number: '07',
        title: 'Pagination (backend)',
        file: 'handlers/posts/posts.go · Index',
        summary: 'সব post একসাথে না এনে ৯টা করে আনি; paginator নিজেই links আর total বানায়।',
        code: `posts, err := model.Query[models.Post]().
    Latest("created_at").
    OrderByDesc("id").
    Paginate(r, r.Page(9))

views := posts.Map(func(post models.Post) PostView {
    return viewForList(r, &post)
})`,
        notes: [
            { code: 'r.Page(9)', text: 'URL-এর ?page=N পড়ে; প্রতি page-এ ৯টা।' },
            {
                code: 'Latest + OrderByDesc(id)',
                text: 'deterministic order — page বদলালে row repeat বা miss হয় না।',
            },
            {
                code: 'Paginate',
                text: 'data + links + total + last_page একসাথে দেয়।',
            },
            {
                code: 'posts.Map',
                text: 'প্রতিটা model-কে PostView-তে বদলায়, কিন্তু pagination metadata অটুট থাকে।',
            },
        ],
    },
    {
        number: '08',
        title: 'Pagination (frontend)',
        file: 'resources/js/pages/Posts/Index.tsx · components/Pagination.tsx',
        summary: 'Server-এর পাঠানো links Inertia Link দিয়ে render করি; current page highlight হয়।',
        code: `{links.map((link, index) =>
    link.url ? (
        <Link
            key={index}
            href={link.url}
            aria-current={link.active ? 'page' : undefined}
            dangerouslySetInnerHTML={{ __html: link.label }}
        />
    ) : (
        <span dangerouslySetInnerHTML={{ __html: link.label }} />
    ),
)}`,
        notes: [
            { code: 'posts.data', text: 'Index page-এ current page-এর posts render করি।' },
            {
                code: 'posts.links',
                text: 'Previous/Next/page numbers — সব backend থেকে তৈরি হয়ে আসে।',
            },
            {
                code: 'link.url null',
                text: 'disabled বা ... — clickable কিছু না, তাই span render করি।',
            },
            {
                code: 'dangerouslySetInnerHTML',
                text: 'Laravel label-এ &laquo;/&raquo; HTML entity থাকে।',
            },
            {
                code: 'lastPage <= 1',
                text: 'এক page-এ সব শেষ হলে pagination nav দেখাই না।',
            },
            {
                code: 'aria-current',
                text: 'screen reader-কে বর্তমান page জানায়।',
            },
        ],
    },
    {
        number: '09',
        title: 'Inertia form',
        file: 'resources/js/pages/Posts/Create.tsx',
        summary: 'Create form-এ file input, preview, validation error আর upload progress — সব এক hook-এ।',
        code: `const { data, setData, post, processing, progress, errors } =
    useForm<PostFormData>({ title: '', body: '', cover: null });

post('/posts', { forceFormData: true, preserveScroll: true });`,
        notes: [
            {
                code: 'cover: File | null',
                text: 'File থাকলে Inertia নিজেই multipart FormData বানায়।',
            },
            {
                code: 'forceFormData',
                text: 'file না থাকলেও multipart পাঠায়, যাতে field behavior একই থাকে।',
            },
            {
                code: 'setData("cover", file)',
                text: 'input onChange-এ file state-এ ঢোকে।',
            },
            {
                code: 'errors.title',
                text: 'server validation fail করলে field-এর নিচে message দেখায়।',
            },
            {
                code: 'progress.percentage',
                text: 'upload progress bar-এর width নির্ধারণ করে।',
            },
            {
                code: 'preview',
                text: 'createObjectURL দিয়ে সাথে সাথে ছবি দেখায়; unmount-এ revoke করে memory ছাড়ে।',
            },
        ],
    },
    {
        number: '10',
        title: 'Feature tests',
        file: 'tests/feature/posts_test.go',
        summary: 'প্রতিটা behavior আসল HTTP request দিয়ে test করি; storage fake আর database isolated।',
        code: `client := tests.New(t, laraveltest.FakeDisk("public"))

client.Upload("/posts", url.Values{
    "title": {"Hello World"},
    "body":  {"First post body."},
}, webtest.FakeImage("cover", "cover.png", 640, 480))

client.Disk("public").AssertExists(*post.ImagePath)`,
        notes: [
            {
                code: 'laraveltest.FakeDisk',
                text: 'public disk-কে temp directory-তে বদলে দেয়; আসল storage-এ হাত পড়ে না।',
            },
            {
                code: 'webtest.FakeImage',
                text: 'valid PNG বানায় — fixture file লাগে না।',
            },
            {
                code: 'client.Upload',
                text: 'multipart POST ঠিক browser-এর মতো পাঠায়।',
            },
            {
                code: 'AssertDatabaseHas',
                text: 'row সত্যিই DB-তে আছে কি না দেখে।',
            },
            {
                code: 'client.Disk(...).AssertExists',
                text: 'file সত্যিই disk-এ গেছে কি না দেখে।',
            },
            {
                code: 'pagination test',
                text: '১০টা post → page 1-এ ৯টা, page 2-এ ১টা — total/last_page সহ।',
            },
        ],
    },
    {
        number: '11',
        title: 'Version reporting',
        file: 'version/version.go',
        summary: 'Homepage আর /api/version এখন আসল installed module version দেখায়।',
        code: `info, ok := debug.ReadBuildInfo()

for _, dep := range info.Deps {
    if dep.Path == "go.laravel.com" {
        return dep.Version
    }
}`,
        notes: [
            {
                code: 'debug.ReadBuildInfo',
                text: 'built binary-তে module version বেক হয়ে থাকে; runtime-এ পড়া যায়।',
            },
            {
                code: 'go.laravel.com',
                text: 'dependency খুঁজে বের করে version (v0.2.0) return করে।',
            },
            {
                code: 'module vs framework',
                text: 'module v0.2.0; framework-এর নিজের constant 0.1.0 — homepage দুটোই দেখায়।',
            },
            {
                code: '/api/version',
                text: '{"laravel":"0.1.0","module":"v0.2.0"} — monitoring/verification-এ কাজে লাগে।',
            },
        ],
    },
    {
        number: '12',
        title: 'WebGPU terrain',
        file: 'resources/js/welcome/terrain.ts · terrain.wgsl',
        summary: 'Homepage-এর WebGPU ল্যান্ডস্কেপ — এক draw call-এ হাজারো instanced dot।',
        code: `const terrain = draw(gpu, {
    shader,
    vertices: 6,
    instances: COLUMNS * ROWS,
});

frameLoop(gpu, (frame) => {
    terrain.set({ params: { time, intro } });
    frame.pass(output, terrain);
});`,
        notes: [
            { code: 'vertices: 6', text: 'প্রতি dot = ২টি triangle = ৬ vertex।' },
            { code: 'instances: 560 * 320', text: 'প্রায় ১.৮ লাখ dot, একই draw call-এ।' },
            {
                code: 'WGSL ridges()',
                text: '৪ octave noise দিয়ে পাহাড়ের উচ্চতা; কোনো texture বা mesh নেই।',
            },
            {
                code: 'reduced motion',
                text: 'OS setting থাকলে time স্থির, টেরেন static হয়ে যায়।',
            },
            {
                code: 'CSS fallback',
                text: 'WebGPU না থাকলে dawn gradient + sky image দেখায়।',
            },
        ],
    },
];
