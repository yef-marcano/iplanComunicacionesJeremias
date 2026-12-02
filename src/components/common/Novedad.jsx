import { BASE } from "env";

import { TarjetaInicio } from './TarjetaInicio';
import { TarjetaNovedad } from './TarjetaNovedad';

// Valores exactos que acepta el back (create.php / listar.php)
export const tiposNovedad = ['Lanzamientos', 'Promociones', 'Mantenimientos'];

// "2026-11-27 00:00:00" -> "2026-11-27" | "2026-11-27 09:30:00" -> "2026-11-27 09:30"
const formatearFecha = (fecha) => {
	if (!fecha) return '';
	const [dia, hora = ''] = fecha.split(' ');
	const horaMinutos = hora.slice(0, 5);
	if (!horaMinutos || horaMinutos === '00:00' || horaMinutos === '23:59') return dia;
	return `${dia} ${horaMinutos}`;
};

// listar.php devuelve boton como booleano; por las dudas se acepta 1/"1"/"true"
const tieneBoton = (valor) => valor === true || valor === 1 || valor === '1' || valor === 'true';

export const Novedad = ({ index, novedad }) => {

	const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';

	const csvUrl = novedad.csv_url
		? (isLocalhost ? `${BASE}${novedad.csv_url}` : novedad.csv_url)
		: '';

	return (
		<>
			{index > 1 && <div className='h-[1px] w-full bg-subtitle my-4'></div>}

			<div className='texto_14_500'>{novedad.titulo}</div>

			<div className='flex items-center justify-between w-full'>
				<div className='flex flex-wrap items-center gap-2'>
					<p className='text-primary texto_16_800'>{formatearFecha(novedad.fecha_desde)}</p> |
					<p className='text-primary texto_16_800'>
						{novedad.fecha_hasta ? formatearFecha(novedad.fecha_hasta) : 'Sin vencimiento'}
					</p> |
					<p className='flex items-center gap-3'>
						<span className='material-symbols-outlined'>id_card</span> {novedad.creador_usuario_ldap}
					</p>
					{novedad.tipo && (
						<>
							| <p className='text-secondary texto_16_800 uppercase'> {novedad.tipo} </p>
						</>
					)}
					{novedad.tarjeta_inicio && (
						<>
							| <p className='text-secondary texto_16_800 uppercase'> SALE EN INICIO </p>
						</>
					)}
					{novedad.situacion && (
						<>
							| <p className='text-secondary texto_16_800 uppercase'> {novedad.situacion} </p>
						</>
					)}
				</div>
			</div>

			{/* En lugar de la imagen: la tarjeta armada */}
			<div className='bg-bg_primary flex flex-col p-4 mt-4 rounded-[8px]'>
				<TarjetaNovedad
					titulo={novedad.titulo}
					descripcion={novedad.descripcion}
					icono={novedad.icono}
					colorFondo={novedad.color_fondo}
					colorBorde={novedad.color_borde}
					etiqueta={novedad.etiqueta}
					boton={tieneBoton(novedad.boton)}
				/>
			</div>

			{/* Tarjeta del Inicio (tarjeta_inicio: { titulo, icono, descripcion, oferta_card } o null) */}
			{novedad.tarjeta_inicio && (
				<div className='flex flex-col gap-[8px] mt-3'>
					<span className='texto_14_500 text-tertiary'>Tarjeta del Inicio</span>
					<TarjetaInicio
						titulo={novedad.tarjeta_inicio.titulo || novedad.titulo}
						icono={novedad.tarjeta_inicio.icono || novedad.icono}
						descripcion={novedad.tarjeta_inicio.descripcion}
						ofertaCard={novedad.tarjeta_inicio.oferta_card}
					/>
				</div>
			)}

			{csvUrl && (
				<div className='flex items-center justify-between mt-3'>
					<div className='text-tertiary'>
						<span className='texto_14_500'>Lista de distribución</span>
						{novedad.total_clientes !== undefined && (
							<p className='texto_14_500'>
								{novedad.total_clientes} clientes · {novedad.total_vistos ?? 0} la vieron
							</p>
						)}
					</div>
					<a
						className='w-[40px] h-[40px] rounded-full bg-primary text-white flex items-center justify-center hover:bg-bg_secondary cursor-pointer'
						href={csvUrl}
						target='_blank'
						rel='noreferrer'>
						<span className='material-symbols-outlined'>
							arrow_circle_down
						</span>
					</a>
				</div>
			)}
		</>
	);
};
