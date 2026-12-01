import { Notificacion, Novedad, tiposNovedad } from 'components'
import { useEffect } from 'react';
import { useDispatch } from "react-redux";
import { getNotificaciones, getNovedades } from 'store';
import {useSelector} from 'react-redux';
import { Loader, Select } from 'componentesUI';
import ReactPaginate from 'react-paginate';
import { useState } from 'react';

const filtroOptions = [
    { value: 'notificaciones', label: 'Notificaciones generales' },
    { value: 'novedades', label: 'Novedades empresas' },
];

export const Archivadas = () => {
    const [filtro, setFiltro] = useState('notificaciones');
    const [tipoNovedad, setTipoNovedad] = useState(''); // '' = todos los tipos

	return (<div className='bg-white flex-1 p-[16px] rounded-[12px] mr-0 xl:mr-[124px] flex flex-col gap-[16px]'>
            
			<div className='border-b-[1px] border-secondary'>
				<p className='text-secondary texto_18_800'>Archivo de comunicaciones</p>
			</div>

            {/* FILTROS */}
            <div className='flex flex-col lg:flex-row lg:items-end gap-[12px]'>
                <div className='w-full lg:w-[450px]'>
                    <Select
                        field={{ name: 'filtro', value: filtro, onChange: e => setFiltro(e.target.value) }}
                        label='Mostrar'>
                        {filtroOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </Select>
                </div>

                {filtro === 'novedades' && (
                    <div className='w-full lg:w-[300px]'>
                        <Select
                            field={{ name: 'tipoNovedad', value: tipoNovedad, onChange: e => setTipoNovedad(e.target.value) }}
                            label='Tipo'>
                            <option value=''>Todos los tipos</option>
                            {tiposNovedad.map(tipo => (
                                <option key={tipo} value={tipo}>
                                    {tipo}
                                </option>
                            ))}
                        </Select>
                    </div>
                )}
            </div>

            {filtro === 'novedades'
                ? <ListaNovedades tipo={tipoNovedad} />
                : <ListaNotificaciones />
            }
		</div>
	);
};

/* Estados compartidos por las dos listas */
const Cargando = () => (
    <div className='p-[8px] flex flex-col items-center justify-center rounded-[12px] gap-[8px]'>
        <Loader color="#FF006E"/>
        <p className='text-primary texto_20_600'> Cargando... </p>
    </div>
);

const SinResultados = ({ texto }) => (
    <div className='bg-bg_primary p-[8px] flex items-center justify-center rounded-[12px] gap-[8px]'>
        <p className='text-secondary texto_20_600'> {texto} </p>
    </div>
);

const ErrorCarga = ({ texto }) => (
    <div className='flex items-center justify-center p-[8px] rounded-[12px] bg-[#FF8661] gap-[8px]'>
        <span className='material-symbols-outlined text-white'>sentiment_sad</span> 
        <p className='text-white texto_20_600'> {texto} </p>
    </div>
);

const Paginador = ({ pageCount, paginaActual, setPaginaActual }) => (
    <ReactPaginate
        breakLabel="..."
        nextLabel="Siguiente >"
        previousLabel="< Anterior"
        onPageChange={event => setPaginaActual(event.selected)}
        pageRangeDisplayed={2}
        marginPagesDisplayed={1}
        pageCount={pageCount}
        forcePage={paginaActual}
        containerClassName="flex gap-2 justify-center mt-4 flex-wrap"
        activeClassName="bg-primary text-white rounded"
        pageClassName="px-3 py-1 rounded bg-gray-200 texto_16_800 text-subtitle"
        previousClassName="px-3 py-1 rounded bg-gray-200 texto_16_800 text-subtitle"
        nextClassName="px-3 py-1 rounded bg-gray-200 texto_16_800 text-subtitle"
        breakClassName="px-2 py-1 texto_16_800 text-subtitle"
    />
);

const notificacionesPorPagina = 10; // Cambiá este valor si querés más/menos por página

/* NOTIFICACIONES GENERALES (lo que ya existía) */
const ListaNotificaciones = () => {
    const dispatch = useDispatch();
    const { notificaciones, isLoadingNotificaciones } = useSelector((state) => state.notificaciones);

    const [paginaActual, setPaginaActual] = useState(0);
    
    const offset = paginaActual * notificacionesPorPagina;
    const notificacionesPagina = notificaciones.slice(offset, offset + notificacionesPorPagina);
    const pageCount = Math.ceil(notificaciones.length / notificacionesPorPagina);

     useEffect(() => {
        dispatch(getNotificaciones('archivadas'))
    }, []);

	if (isLoadingNotificaciones) return <Cargando />;

    if(notificaciones === 'error') return <ErrorCarga texto='Error al cargar las notificaciones archivadas' />;

    if(notificaciones.length === 0) return <SinResultados texto='No hay notificaciones archivadas' />;

	return (
        <>
            <section className="flex flex-col w-full text-bg_secondary">
                {
                    notificacionesPagina.map((notificacion, index) => (
                        <Notificacion
                            id={notificacion.id}
                            index={index + 1}
                            
                            origen={"archivadas"}
                            tipo = {"aumento"}
                            titulo_interno = {notificacion.titulo_interno}
                            fechaIni={notificacion.Desde}
                            fechaFin={notificacion.Hasta}
                            nombre={notificacion.creador_usuario_ldap}
                            titulo={notificacion.Titulo}
                            img={notificacion.archivos ? notificacion.archivos.imagen : ''}
                            msj={notificacion.mensaje_personalizado}
                            msjPush = {notificacion.mensaje_push}
                            lista1={notificacion.archivos ? notificacion.archivos.csv_clientes : ''}
                            lista2={notificacion.archivos ? notificacion.archivos.csv_precios : ''}
                            key={offset + index}
                        />
                    ))
                }
            </section>

            {/* Paginador */}
            {pageCount > 1 && (
                <Paginador pageCount={pageCount} paginaActual={paginaActual} setPaginaActual={setPaginaActual} />
            )}
        </>
	);
};

/* NOVEDADES EMPRESAS (listar.php con filtro=enviadas) */
const ListaNovedades = ({ tipo = '' }) => {
    const dispatch = useDispatch();
    const { novedades, isLoadingNovedades } = useSelector((state) => state.novedades);

    const [paginaActual, setPaginaActual] = useState(0);

    const offset = paginaActual * notificacionesPorPagina;
    const novedadesPagina = novedades.slice(offset, offset + notificacionesPorPagina);
    const pageCount = Math.ceil(novedades.length / notificacionesPorPagina);

    useEffect(() => {
        setPaginaActual(0);
        dispatch(getNovedades('enviadas', tipo));
    }, [tipo]);

    if (isLoadingNovedades) return <Cargando />;

    if (novedades === 'error') return <ErrorCarga texto='Error al cargar las novedades enviadas' />;

    if (novedades.length === 0) return <SinResultados texto={tipo ? `No hay novedades enviadas de tipo ${tipo}` : 'No hay novedades enviadas'} />;

    return (
        <>
            <section className="flex flex-col w-full text-bg_secondary">
                {
                    novedadesPagina.map((novedad, index) => (
                        <Novedad
                            index={index + 1}
                            novedad={novedad}
                            key={novedad.id ?? offset + index}
                        />
                    ))
                }
            </section>

            {/* Paginador */}
            {pageCount > 1 && (
                <Paginador pageCount={pageCount} paginaActual={paginaActual} setPaginaActual={setPaginaActual} />
            )}
        </>
    );
};
