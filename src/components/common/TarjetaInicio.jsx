import { obtenerEmoji } from './TarjetaNovedad';

/* Diseños de la "oferta card" (tarjeta/banner del Inicio del portal miiplanempresas).
   El back recibe oferta_card = 1, 2 o 3 (si no se manda, queda en 1).
   Colores tomados de las capturas del portal. */
export const disenosOfertaCard = [
	{ value: 1, label: 'Celeste', fondo: '#00AEEF' },
	{ value: 2, label: 'Gradiente', fondo: 'linear-gradient(90deg, #E5016D 0%, #366CE8 100%)' },
	{ value: 3, label: 'Rosa', fondo: '#E5016D' },
];

export const fondoOfertaCard = (ofertaCard) =>
	(disenosOfertaCard.find(diseno => diseno.value === Number(ofertaCard)) || disenosOfertaCard[0]).fondo;

/* Preview chico de la tarjeta del Inicio.
   Usa el mismo título y el mismo ícono (emoji) de la novedad; "VER OFERTA" es fijo en el portal. */
export const TarjetaInicio = ({
	titulo = '',
	icono = '',
	descripcion = '',
	ofertaCard = 1,
}) => {
	return (
		<div
			className='flex w-full max-w-[460px] flex-col gap-[10px] rounded-[12px] p-[14px]'
			style={{ background: fondoOfertaCard(ofertaCard) }}>

			<div className='flex items-start gap-[10px]'>
				<span className='novedad__emoji shrink-0 !text-[22px]'>
					{obtenerEmoji(icono)}
				</span>

				<div className='flex min-w-0 flex-col gap-[2px]'>
					<p className='texto_12_800 break-words uppercase text-white'>
						{titulo || 'Título de la novedad'}
					</p>
					<p className='texto_14_500 whitespace-pre-line break-words font-[700] text-white'>
						{descripcion || 'Descripción de la tarjeta'}
					</p>
				</div>
			</div>

			<span className='texto_12_800 w-fit rounded-[25px] bg-white px-[14px] py-[6px] text-[#E5006D]'>
				VER OFERTA →
			</span>
		</div>
	);
};
