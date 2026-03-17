export interface Venta {
    id?: number;
    usuarioId: number;
    usuarioNombre?: string;
    fecha?: Date;
    total?: number;
    detalles: DetalleVenta[];
}

export interface DetalleVenta {
    id?: number;
    productoId: number;
    productoNombre?: string;
    cantidad: number;
    precioUnitario?: number;
    subtotal?: number;
}