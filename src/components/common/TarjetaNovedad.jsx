/* Tarjeta de la novedad tal como la ve el cliente en el portal (miiplanempresas).
   Se usa en la vista previa del formulario, en el resumen y en el historial de enviadas. */
export const TarjetaNovedad = ({
	titulo = '',
	descripcion = '',
	icono = '',
	colorFondo = '#FFFFFF',
	colorBorde = '#C0CFE6',
	etiqueta = '',
}) => {
	return (
		<div
			className='flex w-full max-w-[560px] items-start gap-[12px] rounded-[12px] border-[1px] p-[16px]'
			style={{ backgroundColor: colorFondo, borderColor: colorBorde }}>

			<div
				className='flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[1px] bg-white'
				style={{ borderColor: colorBorde }}>
				<span className='material-symbols-outlined text-primary'>
					{icono || 'campaign'}
				</span>
			</div>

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
			</div>
		</div>
	);
};
