/* Mapeo ícono -> emoji: el portal (miiplanempresas) NO usa la fuente de Material Symbols,
   muestra un emoji según el nombre que guarda el back. Copia exacta de obtenerEmoji() de Javier.
   Si se agrega un ícono acá, tiene que agregarse también en el portal. */
export const mapaEmojis = {
	smart_toy: '🤖',
	campaign: '📢',
	bolt: '⚡',
	notifications: '🔔',
	celebration: '🎉',
	rocket_launch: '🚀',
	warning: '⚠️',
	build: '🔧',
	sell: '🏷️',
	support_agent: '🎧',
	card_giftcard: '🎁',
	info: 'ℹ️',
	star: '⭐',
	check_circle: '✅',
	schedule: '🕒',
	event: '📅',
	security: '🔒',
	new_releases: '🆕',
	speed: '⚡',
	wifi: '📶',
	engineering: '🛠️',
	construction: '🚧',
	update: '🔄',
	payments: '💳',
	description: '📄',
	language: '🌐',
	email: '📧',
	phone: '📞',
	lightbulb: '💡'
};

export const obtenerEmoji = (icono) => {
	const nombre = String(icono || '').trim();

	return Object.prototype.hasOwnProperty.call(mapaEmojis, nombre)
		? mapaEmojis[nombre]
		: '📢';
};

/* Tarjeta de la novedad tal como la ve el cliente en el portal (miiplanempresas).
   Se usa en la vista previa del formulario, en el resumen y en el historial de enviadas. */
export const TarjetaNovedad = ({
	titulo = '',
	descripcion = '',
	icono = '',
	colorFondo = '#FFFFFF',
	colorBorde = '#C0CFE6',
	etiqueta = '',
	boton = false,
}) => {
	return (
		<div
			className='flex w-full max-w-[560px] items-start gap-[12px] rounded-[12px] border-[1px] p-[16px]'
			style={{ backgroundColor: colorFondo, borderColor: colorBorde }}>

			{/* Solo el emoji, sin fondo ni borde */}
			<span className='novedad__emoji shrink-0'>
				{obtenerEmoji(icono)}
			</span>

			<div className='flex min-w-0 flex-col gap-[4px]'>
				<div className='flex flex-wrap items-center gap-[8px]'>
					<p className='texto_16_800 break-words text-subtitle'>
						{titulo || 'Título de la novedad'}
					</p>

					{/* Etiqueta vacía = no se muestra el badge */}
					{etiqueta && (
						<span className='texto_12_800 rounded-[555px] bg-primary px-[8px] py-[2px] uppercase text-white'>
							{etiqueta}
						</span>
					)}
				</div>

				<p className='texto_14_500 whitespace-pre-line break-words text-tertiary'>
					{descripcion || 'Descripción de la novedad'}
				</p>

				{/* Botón opcional: en el portal siempre abre el chat de PatricIA */}
				{boton && (
					<span className='texto_12_800 mt-[4px] flex w-fit items-center rounded-[25px] bg-primary px-[14px] py-[6px] text-white'>
						Chateá con PatricIA
					</span>
				)}
			</div>
		</div>
	);
};
