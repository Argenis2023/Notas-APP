-- Cuaderno docente: esquema de Supabase (generado por tools/gen-sql.mjs, no editar a mano)
--
-- Cómo usarlo: en Supabase abre SQL Editor, pega todo este archivo y presiona Run.
-- Es seguro ejecutarlo más de una vez: no borra datos y agrega las columnas nuevas que falten.
--
-- Seguridad: cada fila pertenece al usuario que la creó (user_id) y las reglas de acceso (RLS)
-- impiden que cualquier otra cuenta la lea o la cambie.

create or replace function public.cuaderno_touch() returns trigger
language plpgsql as $$
begin
  new.server_updated_at = now();
  return new;
end;
$$;

create table if not exists public.secciones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  nombre text,
  grado text,
  anio_escolar text,
  siguiente_codigo integer default 1
);
alter table public.secciones add column if not exists nombre text;
alter table public.secciones add column if not exists grado text;
alter table public.secciones add column if not exists anio_escolar text;
alter table public.secciones add column if not exists siguiente_codigo integer;
create index if not exists secciones_sync on public.secciones (user_id, server_updated_at);
alter table public.secciones enable row level security;
grant select, insert, update, delete on public.secciones to authenticated;
drop policy if exists "solo el dueño" on public.secciones;
create policy "solo el dueño" on public.secciones
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.secciones;
create trigger cuaderno_touch before insert or update on public.secciones
  for each row execute function public.cuaderno_touch();

create table if not exists public.lapsos (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  seccion_id uuid,
  numero integer,
  fecha_inicio date,
  fecha_fin date,
  cerrado boolean,
  dias_habiles integer
);
alter table public.lapsos add column if not exists seccion_id uuid;
alter table public.lapsos add column if not exists numero integer;
alter table public.lapsos add column if not exists fecha_inicio date;
alter table public.lapsos add column if not exists fecha_fin date;
alter table public.lapsos add column if not exists cerrado boolean;
alter table public.lapsos add column if not exists dias_habiles integer;
create index if not exists lapsos_sync on public.lapsos (user_id, server_updated_at);
alter table public.lapsos enable row level security;
grant select, insert, update, delete on public.lapsos to authenticated;
drop policy if exists "solo el dueño" on public.lapsos;
create policy "solo el dueño" on public.lapsos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.lapsos;
create trigger cuaderno_touch before insert or update on public.lapsos
  for each row execute function public.cuaderno_touch();

create table if not exists public.estudiantes (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  seccion_id uuid,
  numero_lista integer,
  nombre_completo text,
  cedula text,
  fecha_nacimiento date,
  sexo text,
  lugar_nacimiento text,
  representante_nombre text,
  representante_contacto text,
  cedula_escolar text,
  representante_cedula text,
  representante_edad integer,
  representante_direccion text,
  necesidades_educativas text,
  observaciones_conducta text,
  codigo_ia text
);
alter table public.estudiantes add column if not exists seccion_id uuid;
alter table public.estudiantes add column if not exists numero_lista integer;
alter table public.estudiantes add column if not exists nombre_completo text;
alter table public.estudiantes add column if not exists cedula text;
alter table public.estudiantes add column if not exists fecha_nacimiento date;
alter table public.estudiantes add column if not exists sexo text;
alter table public.estudiantes add column if not exists lugar_nacimiento text;
alter table public.estudiantes add column if not exists representante_nombre text;
alter table public.estudiantes add column if not exists representante_contacto text;
alter table public.estudiantes add column if not exists cedula_escolar text;
alter table public.estudiantes add column if not exists representante_cedula text;
alter table public.estudiantes add column if not exists representante_edad integer;
alter table public.estudiantes add column if not exists representante_direccion text;
alter table public.estudiantes add column if not exists necesidades_educativas text;
alter table public.estudiantes add column if not exists observaciones_conducta text;
alter table public.estudiantes add column if not exists codigo_ia text;
create index if not exists estudiantes_sync on public.estudiantes (user_id, server_updated_at);
alter table public.estudiantes enable row level security;
grant select, insert, update, delete on public.estudiantes to authenticated;
drop policy if exists "solo el dueño" on public.estudiantes;
create policy "solo el dueño" on public.estudiantes
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.estudiantes;
create trigger cuaderno_touch before insert or update on public.estudiantes
  for each row execute function public.cuaderno_touch();

create table if not exists public.asignaturas (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  seccion_id uuid,
  nombre text,
  orden integer
);
alter table public.asignaturas add column if not exists seccion_id uuid;
alter table public.asignaturas add column if not exists nombre text;
alter table public.asignaturas add column if not exists orden integer;
create index if not exists asignaturas_sync on public.asignaturas (user_id, server_updated_at);
alter table public.asignaturas enable row level security;
grant select, insert, update, delete on public.asignaturas to authenticated;
drop policy if exists "solo el dueño" on public.asignaturas;
create policy "solo el dueño" on public.asignaturas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.asignaturas;
create trigger cuaderno_touch before insert or update on public.asignaturas
  for each row execute function public.cuaderno_touch();

create table if not exists public.evaluaciones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  asignatura_id uuid,
  lapso_id uuid,
  nombre text,
  tipo text,
  fecha date
);
alter table public.evaluaciones add column if not exists asignatura_id uuid;
alter table public.evaluaciones add column if not exists lapso_id uuid;
alter table public.evaluaciones add column if not exists nombre text;
alter table public.evaluaciones add column if not exists tipo text;
alter table public.evaluaciones add column if not exists fecha date;
create index if not exists evaluaciones_sync on public.evaluaciones (user_id, server_updated_at);
alter table public.evaluaciones enable row level security;
grant select, insert, update, delete on public.evaluaciones to authenticated;
drop policy if exists "solo el dueño" on public.evaluaciones;
create policy "solo el dueño" on public.evaluaciones
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.evaluaciones;
create trigger cuaderno_touch before insert or update on public.evaluaciones
  for each row execute function public.cuaderno_touch();

create table if not exists public.indicadores (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  evaluacion_id uuid,
  texto text,
  etiqueta text,
  orden integer,
  peso numeric
);
alter table public.indicadores add column if not exists evaluacion_id uuid;
alter table public.indicadores add column if not exists texto text;
alter table public.indicadores add column if not exists etiqueta text;
alter table public.indicadores add column if not exists orden integer;
alter table public.indicadores add column if not exists peso numeric;
create index if not exists indicadores_sync on public.indicadores (user_id, server_updated_at);
alter table public.indicadores enable row level security;
grant select, insert, update, delete on public.indicadores to authenticated;
drop policy if exists "solo el dueño" on public.indicadores;
create policy "solo el dueño" on public.indicadores
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.indicadores;
create trigger cuaderno_touch before insert or update on public.indicadores
  for each row execute function public.cuaderno_touch();

create table if not exists public.resultados (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  indicador_id uuid,
  estudiante_id uuid,
  nivel text,
  observacion text
);
alter table public.resultados add column if not exists indicador_id uuid;
alter table public.resultados add column if not exists estudiante_id uuid;
alter table public.resultados add column if not exists nivel text;
alter table public.resultados add column if not exists observacion text;
create index if not exists resultados_sync on public.resultados (user_id, server_updated_at);
alter table public.resultados enable row level security;
grant select, insert, update, delete on public.resultados to authenticated;
drop policy if exists "solo el dueño" on public.resultados;
create policy "solo el dueño" on public.resultados
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.resultados;
create trigger cuaderno_touch before insert or update on public.resultados
  for each row execute function public.cuaderno_touch();

create table if not exists public.notas (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  evaluacion_id uuid,
  estudiante_id uuid,
  nota_calculada integer,
  nota_final integer,
  observacion text
);
alter table public.notas add column if not exists evaluacion_id uuid;
alter table public.notas add column if not exists estudiante_id uuid;
alter table public.notas add column if not exists nota_calculada integer;
alter table public.notas add column if not exists nota_final integer;
alter table public.notas add column if not exists observacion text;
create index if not exists notas_sync on public.notas (user_id, server_updated_at);
alter table public.notas enable row level security;
grant select, insert, update, delete on public.notas to authenticated;
drop policy if exists "solo el dueño" on public.notas;
create policy "solo el dueño" on public.notas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.notas;
create trigger cuaderno_touch before insert or update on public.notas
  for each row execute function public.cuaderno_touch();

create table if not exists public.asistencia (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  estudiante_id uuid,
  fecha date,
  estado text
);
alter table public.asistencia add column if not exists estudiante_id uuid;
alter table public.asistencia add column if not exists fecha date;
alter table public.asistencia add column if not exists estado text;
create index if not exists asistencia_sync on public.asistencia (user_id, server_updated_at);
alter table public.asistencia enable row level security;
grant select, insert, update, delete on public.asistencia to authenticated;
drop policy if exists "solo el dueño" on public.asistencia;
create policy "solo el dueño" on public.asistencia
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.asistencia;
create trigger cuaderno_touch before insert or update on public.asistencia
  for each row execute function public.cuaderno_touch();

create table if not exists public.recomendaciones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  asignatura_id uuid,
  indicador_etiqueta text,
  deficiencia text,
  recomendacion text,
  origen text
);
alter table public.recomendaciones add column if not exists asignatura_id uuid;
alter table public.recomendaciones add column if not exists indicador_etiqueta text;
alter table public.recomendaciones add column if not exists deficiencia text;
alter table public.recomendaciones add column if not exists recomendacion text;
alter table public.recomendaciones add column if not exists origen text;
create index if not exists recomendaciones_sync on public.recomendaciones (user_id, server_updated_at);
alter table public.recomendaciones enable row level security;
grant select, insert, update, delete on public.recomendaciones to authenticated;
drop policy if exists "solo el dueño" on public.recomendaciones;
create policy "solo el dueño" on public.recomendaciones
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.recomendaciones;
create trigger cuaderno_touch before insert or update on public.recomendaciones
  for each row execute function public.cuaderno_touch();

create table if not exists public.reportes (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  tipo text,
  estudiante_id uuid,
  seccion_id uuid,
  lapso_id uuid,
  texto text,
  generado_con_ia boolean,
  revisado_en timestamptz
);
alter table public.reportes add column if not exists tipo text;
alter table public.reportes add column if not exists estudiante_id uuid;
alter table public.reportes add column if not exists seccion_id uuid;
alter table public.reportes add column if not exists lapso_id uuid;
alter table public.reportes add column if not exists texto text;
alter table public.reportes add column if not exists generado_con_ia boolean;
alter table public.reportes add column if not exists revisado_en timestamptz;
create index if not exists reportes_sync on public.reportes (user_id, server_updated_at);
alter table public.reportes enable row level security;
grant select, insert, update, delete on public.reportes to authenticated;
drop policy if exists "solo el dueño" on public.reportes;
create policy "solo el dueño" on public.reportes
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.reportes;
create trigger cuaderno_touch before insert or update on public.reportes
  for each row execute function public.cuaderno_touch();

create table if not exists public.anotaciones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  estudiante_id uuid,
  seccion_id uuid,
  fecha date,
  texto text,
  tipo text
);
alter table public.anotaciones add column if not exists estudiante_id uuid;
alter table public.anotaciones add column if not exists seccion_id uuid;
alter table public.anotaciones add column if not exists fecha date;
alter table public.anotaciones add column if not exists texto text;
alter table public.anotaciones add column if not exists tipo text;
create index if not exists anotaciones_sync on public.anotaciones (user_id, server_updated_at);
alter table public.anotaciones enable row level security;
grant select, insert, update, delete on public.anotaciones to authenticated;
drop policy if exists "solo el dueño" on public.anotaciones;
create policy "solo el dueño" on public.anotaciones
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.anotaciones;
create trigger cuaderno_touch before insert or update on public.anotaciones
  for each row execute function public.cuaderno_touch();

create table if not exists public.agenda (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  seccion_id uuid,
  fecha date,
  hora text,
  titulo text,
  tipo text,
  nota text,
  hecho boolean
);
alter table public.agenda add column if not exists seccion_id uuid;
alter table public.agenda add column if not exists fecha date;
alter table public.agenda add column if not exists hora text;
alter table public.agenda add column if not exists titulo text;
alter table public.agenda add column if not exists tipo text;
alter table public.agenda add column if not exists nota text;
alter table public.agenda add column if not exists hecho boolean;
create index if not exists agenda_sync on public.agenda (user_id, server_updated_at);
alter table public.agenda enable row level security;
grant select, insert, update, delete on public.agenda to authenticated;
drop policy if exists "solo el dueño" on public.agenda;
create policy "solo el dueño" on public.agenda
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.agenda;
create trigger cuaderno_touch before insert or update on public.agenda
  for each row execute function public.cuaderno_touch();

create table if not exists public.planificaciones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  seccion_id uuid,
  fecha date,
  area text,
  tema text,
  proyecto text,
  lineas text,
  tejido text,
  intencion text,
  inicio text,
  desarrollo text,
  cierre text,
  evaluacion text,
  generado_con_ia boolean
);
alter table public.planificaciones add column if not exists seccion_id uuid;
alter table public.planificaciones add column if not exists fecha date;
alter table public.planificaciones add column if not exists area text;
alter table public.planificaciones add column if not exists tema text;
alter table public.planificaciones add column if not exists proyecto text;
alter table public.planificaciones add column if not exists lineas text;
alter table public.planificaciones add column if not exists tejido text;
alter table public.planificaciones add column if not exists intencion text;
alter table public.planificaciones add column if not exists inicio text;
alter table public.planificaciones add column if not exists desarrollo text;
alter table public.planificaciones add column if not exists cierre text;
alter table public.planificaciones add column if not exists evaluacion text;
alter table public.planificaciones add column if not exists generado_con_ia boolean;
create index if not exists planificaciones_sync on public.planificaciones (user_id, server_updated_at);
alter table public.planificaciones enable row level security;
grant select, insert, update, delete on public.planificaciones to authenticated;
drop policy if exists "solo el dueño" on public.planificaciones;
create policy "solo el dueño" on public.planificaciones
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.planificaciones;
create trigger cuaderno_touch before insert or update on public.planificaciones
  for each row execute function public.cuaderno_touch();

create table if not exists public.configuracion (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  umbral_indicador_debil numeric default 50,
  minimo_aprobatorio integer default 10,
  puntos_logrado numeric default 1,
  puntos_en_proceso numeric default 0.5,
  puntos_no_logrado numeric default 0,
  tabla_conversion jsonb,
  hora_aviso text default '16:30',
  dias_aviso integer default 3,
  efemerides jsonb,
  institucion_nombre text,
  institucion_subtitulo text,
  institucion_encabezado text,
  institucion_color text,
  institucion_logo text,
  docente_nombre text,
  docente_cedula text,
  docente_ef_nombre text,
  docente_ef_cedula text,
  director_nombre text,
  director_cedula text
);
alter table public.configuracion add column if not exists umbral_indicador_debil numeric;
alter table public.configuracion add column if not exists minimo_aprobatorio integer;
alter table public.configuracion add column if not exists puntos_logrado numeric;
alter table public.configuracion add column if not exists puntos_en_proceso numeric;
alter table public.configuracion add column if not exists puntos_no_logrado numeric;
alter table public.configuracion add column if not exists tabla_conversion jsonb;
alter table public.configuracion add column if not exists hora_aviso text;
alter table public.configuracion add column if not exists dias_aviso integer;
alter table public.configuracion add column if not exists efemerides jsonb;
alter table public.configuracion add column if not exists institucion_nombre text;
alter table public.configuracion add column if not exists institucion_subtitulo text;
alter table public.configuracion add column if not exists institucion_encabezado text;
alter table public.configuracion add column if not exists institucion_color text;
alter table public.configuracion add column if not exists institucion_logo text;
alter table public.configuracion add column if not exists docente_nombre text;
alter table public.configuracion add column if not exists docente_cedula text;
alter table public.configuracion add column if not exists docente_ef_nombre text;
alter table public.configuracion add column if not exists docente_ef_cedula text;
alter table public.configuracion add column if not exists director_nombre text;
alter table public.configuracion add column if not exists director_cedula text;
create index if not exists configuracion_sync on public.configuracion (user_id, server_updated_at);
alter table public.configuracion enable row level security;
grant select, insert, update, delete on public.configuracion to authenticated;
drop policy if exists "solo el dueño" on public.configuracion;
create policy "solo el dueño" on public.configuracion
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.configuracion;
create trigger cuaderno_touch before insert or update on public.configuracion
  for each row execute function public.cuaderno_touch();

create table if not exists public.avisos (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  tipo text,
  fecha_programada timestamptz,
  referencia_id uuid,
  enviado boolean
);
alter table public.avisos add column if not exists tipo text;
alter table public.avisos add column if not exists fecha_programada timestamptz;
alter table public.avisos add column if not exists referencia_id uuid;
alter table public.avisos add column if not exists enviado boolean;
create index if not exists avisos_sync on public.avisos (user_id, server_updated_at);
alter table public.avisos enable row level security;
grant select, insert, update, delete on public.avisos to authenticated;
drop policy if exists "solo el dueño" on public.avisos;
create policy "solo el dueño" on public.avisos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.avisos;
create trigger cuaderno_touch before insert or update on public.avisos
  for each row execute function public.cuaderno_touch();

create table if not exists public.suscripciones_push (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  server_updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  endpoint text,
  claves jsonb
);
alter table public.suscripciones_push add column if not exists endpoint text;
alter table public.suscripciones_push add column if not exists claves jsonb;
create index if not exists suscripciones_push_sync on public.suscripciones_push (user_id, server_updated_at);
alter table public.suscripciones_push enable row level security;
grant select, insert, update, delete on public.suscripciones_push to authenticated;
drop policy if exists "solo el dueño" on public.suscripciones_push;
create policy "solo el dueño" on public.suscripciones_push
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop trigger if exists cuaderno_touch on public.suscripciones_push;
create trigger cuaderno_touch before insert or update on public.suscripciones_push
  for each row execute function public.cuaderno_touch();
