-- ============================================================================
-- v400 · Auditor de zona
-- Pegar UNA vez en: Supabase -> SQL Editor -> New query -> Run.
-- Solo AGREGA reglas nuevas: no cambia ni quita ninguna de las que ya existen
-- (Dirección, coordinadores y los demás siguen igual) y no toca ningún dato.
-- Es seguro correrlo otra vez.
--
-- Qué hace: una cuenta con rol 'auditor_zona' lee y escribe SOLO lo de los módulos
-- de su zona. En perfiles.modulo lleva la lista separada por comas, por ejemplo:
--   Guadalajara,Tlaquepaque,Querétaro,_zona2,__almacen2
-- Además lee (sin poder cambiar) la configuración general ('_global') y ve los
-- traspasos donde uno de sus módulos manda o recibe.
-- ============================================================================

-- 1) Leer
drop policy if exists "auditor de zona lee su zona" on public.docs;
create policy "auditor de zona lee su zona" on public.docs
  for select to authenticated using (
    docs.modulo = any (array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
    or (docs.collection = 'config' and docs.modulo = '_global' and (
      select count(*) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona') > 0)
    or (docs.collection = 'prestamos' and array[docs.payload->>'origen', docs.payload->>'destino'] && array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
  );

-- 2) Guardar algo nuevo
drop policy if exists "auditor de zona guarda en su zona" on public.docs;
create policy "auditor de zona guarda en su zona" on public.docs
  for insert to authenticated with check (
    docs.modulo = any (array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
    or (docs.collection = 'prestamos' and docs.modulo is null and array[docs.payload->>'origen', docs.payload->>'destino'] && array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
  );

-- 3) Corregir algo de su zona
drop policy if exists "auditor de zona corrige en su zona" on public.docs;
create policy "auditor de zona corrige en su zona" on public.docs
  for update to authenticated using (
    docs.modulo = any (array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
    or (docs.collection = 'prestamos' and docs.modulo is null and array[docs.payload->>'origen', docs.payload->>'destino'] && array(
      select unnest(string_to_array(p.modulo, ',')) from public.perfiles p
      where p.user_id = (select auth.uid()) and p.rol = 'auditor_zona'))
  );

-- 4) Para que Dirección nombre (o quite) al auditor desde la app, en Usuarios.
--    Solo la puede usar una cuenta con rol 'admin'; a cualquier otra le dice que no.
create or replace function public.am_poner_perfil(p_user uuid, p_rol text, p_modulo text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.perfiles where user_id = auth.uid() and rol = 'admin') then
    raise exception 'Solo Dirección puede cambiar usuarios.';
  end if;
  if p_rol not in ('auditor_zona','coordinador') then
    raise exception 'Este botón solo es para auditor de zona o coordinador.';
  end if;
  if p_user = auth.uid() then
    raise exception 'No puedes cambiar tu propia cuenta.';
  end if;
  update public.perfiles set rol = p_rol, modulo = nullif(p_modulo, '') where user_id = p_user;
  if not found then raise exception 'No encontré a ese usuario.'; end if;
end;
$$;
revoke all on function public.am_poner_perfil(uuid, text, text) from public, anon;
grant execute on function public.am_poner_perfil(uuid, text, text) to authenticated;

-- Para revisar que quedó (deben salir 3 renglones):
select policyname, cmd from pg_policies where tablename = 'docs' and policyname like 'auditor de zona%' order by 1;
