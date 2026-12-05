CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  disabled      boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions(user_id);

CREATE TABLE invites (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code_hash  text NOT NULL UNIQUE,
  note       text NOT NULL DEFAULT '',
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_by    integer REFERENCES users(id) ON DELETE SET NULL,
  used_at    timestamptz
);

CREATE TABLE profiles (
  user_id             integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nama                text NOT NULL DEFAULT '',
  email               text NOT NULL DEFAULT '',
  telepon             text NOT NULL DEFAULT '',
  alamat              text NOT NULL DEFAULT '',
  linkedin            text NOT NULL DEFAULT '',
  github              text NOT NULL DEFAULT '',
  ringkasan           text NOT NULL DEFAULT '',
  pendidikan          text NOT NULL DEFAULT '',
  pengalaman          text NOT NULL DEFAULT '',
  keahlian_teknis     text[] NOT NULL DEFAULT '{}',
  keahlian_non_teknis text[] NOT NULL DEFAULT '{}',
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cvs (
  user_id     integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  filename    text NOT NULL,
  data        bytea NOT NULL,
  content     text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE smtp_settings (
  user_id      integer PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  host         text NOT NULL,
  port         integer NOT NULL,
  username     text NOT NULL,
  password_enc text NOT NULL
);

CREATE TABLE applications (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id           integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  posisi            text NOT NULL,
  perusahaan        text NOT NULL,
  sumber            text NOT NULL DEFAULT '',
  job_url           text NOT NULL DEFAULT '',
  job_description   text NOT NULL DEFAULT '',
  status            text NOT NULL DEFAULT 'draf'
                    CHECK (status IN ('draf', 'terkirim', 'wawancara', 'ditawari', 'diterima', 'ditolak')),
  catatan           text NOT NULL DEFAULT '',
  tanggal_lamar     date,
  tanggal_wawancara date,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, user_id)
);
CREATE INDEX applications_user_idx ON applications(user_id, updated_at DESC);

CREATE TABLE documents (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id integer NOT NULL,
  user_id        integer NOT NULL,
  type           text NOT NULL CHECK (type IN ('surat_lamaran', 'terima_kasih', 'tindak_lanjut', 'saran_cv')),
  subject        text NOT NULL DEFAULT '',
  content        text NOT NULL,
  match_score    integer CHECK (match_score BETWEEN 0 AND 100),
  strengths      text[] NOT NULL DEFAULT '{}',
  gaps           text[] NOT NULL DEFAULT '{}',
  sent_to        text,
  sent_at        timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (application_id, user_id) REFERENCES applications(id, user_id) ON DELETE CASCADE
);
CREATE INDEX documents_app_idx ON documents(application_id, created_at DESC);

CREATE TABLE ai_usage (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  count   integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
