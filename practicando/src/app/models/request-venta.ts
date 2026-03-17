export interface RequestVenta {
    usuarioId: number;
    detalles: RequestDetalleVenta[];
}

export interface RequestDetalleVenta {
    productoId: number;
    cantidad: number;
}