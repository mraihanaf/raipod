// Atlas config: db/schema.sql (desired state) -> db/migrations (versioned).
// `dev` is a throwaway database Atlas uses to compute diffs; it never touches real data.
variable "database_url" {
  type    = string
  default = getenv("DATABASE_URL")
}

env "local" {
  src = "file://db/schema.sql"
  url = var.database_url
  dev = "docker://postgres/17/dev?search_path=public"
  migration {
    dir    = "file://db/migrations"
    format = atlas
  }
  format {
    migrate {
      diff = "{{ sql . \"  \" }}"
    }
  }
}
