create database db_hla encoding 'UTF-8';

create schema mod_administracion;
create schema mod_pqr;

-- Datos del modulo de ubicaciones
insert into mod_administracion.ubc_tipos ("id", "nombre") values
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
insert into mod_administracion.usr_estados ("id", "nombre") values
(1,'Activo'),
(2,'Inactivo'),
(3,'Bloqueado');

insert into mod_administracion.usr_sexo ("id", "descripcion") values
(1, 'Masculino'),
(2, 'Femenino');

-- Datos para el modulo de menus
insert into mod_administracion.men_tipos ("id", "nombre") values
(1,'Módulo'),
(2,'Submenú'),
(3,'Vista'),
(4,'Pestaña');

