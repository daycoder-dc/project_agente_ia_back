create schema hla_adm;

-- Datos del modulo de ubicaciones
insert into hla_adm.ubc_tipos ("id", "nombre") values
(1,'Pais'),
(2,'Departamento'),
(3,'Estado'),
(4,'Provincia'),
(5,'Condado'),
(6,'Ciudad'),
(7,'Municipio'),
(8,'Corregimiento'),
(9,'Vereda'),
(10,'Comuna'),
(11,'Barrio'),
(12,'Localidad'),
(13,'Distrito'),
(14,'Región'),
(15,'Pueblo'),
(16,'Villa');

-- Datos para el modulo de usuarios
insert into hla_adm.usr_estados ("id", "nombre") values
(1,'Activo'),
(2,'Inactivo'),
(3,'Bloqueado');

insert into hla_adm.usr_sexo ("id", "descripcion") values
(1, 'Masculino'),
(2, 'Femenino');

-- Datos para el modulo de menus
insert into hla_adm.men_tipos ("id", "nombre") values
(1,'Módulo'),
(2,'Submenú'),
(3,'Vista'),
(4,'Pestaña');

INSERT INTO hla_adm.men_menus (id, nombre,ruta,icono,orden,tipo_id,visible,base) VALUES
(1, 'Inicio','/home','pi pi-home',1,3,true,true),
(2, 'Configuración',NULL,'pi pi-cog',2,1,true,false),
(3, 'Usuarios','/home/usuarios',NULL,1,3,true,false),
(4, 'Roles y permisos','/home/roles-y-permisos',NULL,2,3,true,false),
(5, 'Bandeja de entrada','/home',NULL,3,1,false,false),
(6, 'Detalle de la pqr',NULL,NULL,1,3,false,false),
(7, 'Chat Bot',NULL,NULL,2,3,false,false);

insert into hla_adm.men_relaciones (padre_menu_id, hijo_menu_id) values
(2, 3),
(2, 4),
(5, 6),
(5, 7);

--Datos de los proyectos
insert into hla_adm.pry_proyectos (id, nombre) values
(1, 'Afinia'),
(2, 'Aire');

-- Datos de los pqr
insert into hla_adm.pqr_estado ("id", "descripcion") values
(1, 'Pendiente pdf. PQR'),
(2, 'Pendiente Procesar'),
(3, 'Procesado - Clasificado'),
(4, 'Pendiente Pruebas'),
(5, 'Casos especiales'),
(6, 'Escalado - Ipo'),
(7, 'Pendiente informacion'),
(8, 'Carta Proyectada');


-- Funciones para consultar tablas mercurio y of
create or replace function hla_adm.tabla_afinia()
returns table (
	id int, rad_open varchar, rad_mercurio varchar, asunto varchar, tipo_pqr varchar,
	nic varchar, dias_habiles int, fecha_vencimiento date, fecha_radicacion timestamp,
	resumen_caso text, nombre_reclamante varchar, direccion_fisica varchar, correo varchar,
	estado_agente varchar, tabla text
)
language plpgsql
as $$
begin
	return query
	select * from (
	  SELECT m_afinia_p.id, m_afinia_p.rad_open, m_afinia_p.rad_mercurio, m_afinia_p.asunto, m_afinia_p.tipo_pqr,
	  m_afinia_p.nic, m_afinia_p.dias_habiles, m_afinia_p.fecha_vencimiento, m_afinia_p.fecha_radicacion,
	  m_afinia_p.observaciones as "resumen_caso", m_afinia_p.nombre_reclamante,
	  m_afinia_p.direccion_notificacion_1  as "direccion_fisica", m_afinia_p.email as "correo",
	  case
	  	when pe.descripcion is not null then pe.descripcion
	  	when oa.id is not null then 'Pendiente Procesar'
	  	else 'Pendiente pdf. PQR'
	  end as "estado_agente", 'mercurio_afinia_pendientes' as "tabla"
	  FROM data_general.mercurio_afinia_pendientes m_afinia_p
	  left join hla_adm.pqr_caso pc on pc.origen_id = m_afinia_p.id and pc.origen_tabla = 'mercurio_afinia_pendientes' and pc.eliminado = false
	  left join hla_adm.pqr_estado pe on pe.id = pc.estado_id
	  left join data_general.ov_afinia oa on oa.numero_reclamo_sgc = m_afinia_p.rad_open
	  UNION
	  SELECT m_afinia_v.id, m_afinia_v.rad_open, m_afinia_v.rad_mercurio, m_afinia_v.asunto, m_afinia_v.tipo_pqr,
	  m_afinia_v.nic, m_afinia_v.dias_habiles, m_afinia_v.fecha_vencimiento, m_afinia_v.fecha_radicacion,
	  m_afinia_v.descripcion as "resumen_caso",  m_afinia_v.nombre_reclamante,
	  m_afinia_v.direccion_notificacion as "direccion_fisica", m_afinia_v.email as "correo",
	  case
		when pe.descripcion is not null then pe.descripcion
	  	when oa.id is not null then 'Pendiente Procesar'
	  	else 'Pendiente pdf. PQR'
	  end as "estado_agente", 'mercurio_afinia_verbales' as "tabla"
	  FROM data_general.mercurio_afinia_verbales  m_afinia_v
	  left join hla_adm.pqr_caso pc on pc.origen_id = m_afinia_v.id and pc.origen_tabla = 'mercurio_afinia_verbales' and pc.eliminado = false
	  left join hla_adm.pqr_estado pe on pe.id = pc.estado_id
	  left join data_general.ov_afinia oa on oa.numero_reclamo_sgc = m_afinia_v.rad_open
	) as bandeja
	order by bandeja.fecha_radicacion desc;
end;
$$;


create or replace function hla_adm.tabla_aire()
returns table (
	id int, rad_open varchar, rad_mercurio varchar, asunto varchar, tipo_pqr varchar,
	nic varchar, dias_habiles int, fecha_vencimiento date, fecha_radicacion timestamp,
	resumen_caso text, nombre_reclamante varchar, direccion_fisica varchar, correo varchar,
	estado_agente varchar, tabla text
)
language plpgsql
as $$
begin
	return query
   	select * from (
	  select m_aire_p.id, m_aire_p.rad_open, m_aire_p.rad_mercurio, m_aire_p.asunto, m_aire_p.tipo_pqr,
	  m_aire_p.nic, m_aire_p.dias_habiles, m_aire_p.fecha_vencimiento, m_aire_p.fecha_radicacion,
	  m_aire_p.observaciones as "resumen_caso", m_aire_p.nombre_reclamante,
	  m_aire_p.direccion_notificacion_1 as "direccion_fisica", m_aire_p.email as "correo",
	  case
	  	when pe.descripcion is not null then pe.descripcion
	  	when ai.id is not null then 'Pendiente Procesar'
	  	else 'Pendiente pdf. PQR'
	  end as "estado_agente", 'mercurio_aire_pendientes' as "tabla"
	  from data_general.mercurio_aire_pendientes m_aire_p
	  left join hla_adm.pqr_caso pc on pc.origen_id = m_aire_p.id and pc.origen_tabla = 'mercurio_aire_pendientes' and pc.eliminado = false
	  left join hla_adm.pqr_estado pe on pe.id = pc.estado_id
	  left join data_general.ov_aire ai on ai.numero_reclamo_sgc = m_aire_p.rad_open
	) as bandeja
	order by bandeja.fecha_radicacion desc;
end;
$$;



-- Trigger para insertar estados en nuevos caso pqr
create or replace function estados_historial_new_pqr_caso()
returns trigger
language plpgsql
as $$
begin
	insert into hla_adm.pqr_historial ("caso_id", "estado") values
	(new.id, 'Pendiente Procesar'),
	(new.id, 'Procesado - Clasificado'),
	(new.id, 'Carta Proyectada');

	return new;
end;
$$;


create trigger trg_estados_historialalter
after insert on hla_adm.pqr_caso
for each row
execute function estados_historial_new_pqr_caso();
