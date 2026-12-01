create extension if not exists vector;

create table documents (
  id bigserial primary key,
  source text not null,
  content text not null,
  embedding vector(768),
  created_at timestamptz default now()
);
alter table documents enable row level security;
create index on documents using hnsw (embedding vector_cosine_ops);

create or replace function match_documents(query_embedding vector(768), match_count int default 5)
returns table (id bigint, source text, content text, similarity float)
language sql stable as $$
  select id, source, content, 1 - (embedding <=> query_embedding) as similarity
  from documents
  order by embedding <=> query_embedding
  limit match_count;
$$;
