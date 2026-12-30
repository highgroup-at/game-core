-- The games that use this service. Everything stored later (statistics, saves, profiles) refers to one of them.
CREATE TABLE games (
  id   TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9-]*'),
  name TEXT NOT NULL,
  url  TEXT NOT NULL
) STRICT;

INSERT INTO games (id, name, url) VALUES
  ('highground', 'Highground', 'https://highground.highgroup.at'),
  ('corefactory', 'CoreFactory', 'https://corefactory.highgroup.at');
