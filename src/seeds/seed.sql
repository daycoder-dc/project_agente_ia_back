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


-- Trigger para insertar estados en nuevos caso pqr
create or replace function estados_historial_new_pqr_caso()
returns trigger
language plpgsql
as $$
begin
	insert into hla_adm.pqr_historial ("caso_id", "estado_id") values
	(new.id, 2),
	(new.id, 3),
	(new.id, 8);

	return new;
end;
$$;

create trigger trg_estados_historialalter
after insert on hla_adm.pqr_caso
for each row
execute function estados_historial_new_pqr_caso();
