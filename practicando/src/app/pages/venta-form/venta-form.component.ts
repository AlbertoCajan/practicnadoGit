import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { VentaService } from '../../services/venta.service';
import { UsuarioService } from '../../services/usuario.service';
import { ProductoService } from '../../services/producto.service';
import { Usuario } from '../../models/usuario';
import { Producto } from '../../models/producto';
import { Venta } from '../../models/venta';

@Component({
  selector: 'app-venta-form',
  templateUrl: './venta-form.component.html',
  styleUrls: ['./venta-form.component.css']
})
export class VentaFormComponent implements OnInit {
  ventas: Venta[] = [];
  formVenta!: FormGroup;
  usuarios: Usuario[] = [];
  productos: Producto[] = [];
  productosDisponibles: Producto[] = [];
  loading = false;
  submitting = false;
  ventaEditandoId: number | null = null;
  filtroUsuario: string = '';

  constructor(
    private ventaService: VentaService,
    private usuarioService: UsuarioService,
    private productoService: ProductoService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.cargarUsuarios();
    this.cargarProductos();
    this.cargarVentas();
  }

  initForm() {
    this.formVenta = this.fb.group({
      usuarioId: ['', Validators.required],
      detalles: this.fb.array([])
    });
    
    this.agregarDetalle();
  }

  get detallesArray() {
    return this.formVenta.get('detalles') as FormArray;
  }

  crearDetalleFormGroup(): FormGroup {
    return this.fb.group({
      productoId: ['', Validators.required],
      cantidad: ['', [Validators.required, Validators.min(1)]]
    });
  }

  agregarDetalle() {
    const grupo = this.crearDetalleFormGroup();

    grupo.get('productoId')?.valueChanges.subscribe(() => {
      this.cdr.detectChanges();
    });

    grupo.get('cantidad')?.valueChanges.subscribe(() => {
      this.cdr.detectChanges();
    });

    this.detallesArray.push(grupo);
  }

  eliminarDetalle(index: number) {
    this.detallesArray.removeAt(index);
  }

  cargarUsuarios() {
    this.usuarioService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        alert('Error al cargar usuarios');
      }
    });
  }

  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (data) => {
        this.productos = data;
        this.actualizarProductosDisponibles();
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        alert('Error al cargar productos');
      }
    });
  }

  actualizarProductosDisponibles() {
    this.productosDisponibles = this.productos.filter(p => p.stock > 0);
  }

  cargarVentas() {
    this.loading = true;
    this.ventaService.getVentas().subscribe({
      next: (data) => {
        this.ventas = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar ventas:', error);
        this.loading = false;
        alert('Error al cargar ventas');
      }
    });
  }

  getProductoNombre(productoId: number): string {
    const producto = this.productos.find(p => p.id === productoId);
    return producto ? producto.nombre : 'Producto no encontrado';
  }

  getProductoPrecio(productoId: number): number {
  const producto = this.productos.find(p => p.id === Number(productoId)); 
  return producto ? producto.precio : 0;
}

  getUsuarioNombre(usuarioId: number): string {
    const usuario = this.usuarios.find(u => u.id === usuarioId);
    return usuario ? usuario.nombre : 'Usuario no encontrado';
  }

  calcularSubtotal(index: number): number {
  const detalle = this.detallesArray.at(index);
  const productoId = Number(detalle.get('productoId')?.value); // <-- convertir a Number
  const cantidad = Number(detalle.get('cantidad')?.value);     // <-- convertir a Number
  
  if (productoId && cantidad) {
    const precio = this.getProductoPrecio(productoId);
    return precio * cantidad;
  }
  return 0;
}

  calcularTotal(): number {
    let total = 0;
    for (let i = 0; i < this.detallesArray.length; i++) {
      total += this.calcularSubtotal(i);
    }
    return total;
  }

  guardarVenta() {
    if (this.formVenta.invalid) {
      Object.keys(this.formVenta.controls).forEach(key => {
        this.formVenta.get(key)?.markAsTouched();
      });
      return;
    }

    if (this.detallesArray.length === 0) {
      alert('Debe agregar al menos un producto');
      return;
    }

    for (let i = 0; i < this.detallesArray.length; i++) {
      const detalle = this.detallesArray.at(i);
      const productoId = detalle.get('productoId')?.value;
      const cantidad = detalle.get('cantidad')?.value;
      const producto = this.productos.find(p => p.id === productoId);
      
      if (producto && cantidad > producto.stock) {
        alert(`Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`);
        return;
      }
    }

    this.submitting = true;
    const requestVenta = {
      usuarioId: this.formVenta.get('usuarioId')?.value,
      detalles: this.detallesArray.value
    };

    if (this.ventaEditandoId) {
      this.ventaService.actualizarVenta(this.ventaEditandoId, requestVenta).subscribe({
        next: () => {
          this.cargarVentas();
          this.cargarProductos();
          this.resetForm();
          this.submitting = false;
          alert('Venta actualizada con éxito');
        },
        error: (error) => {
          console.error('Error al actualizar venta:', error);
          this.submitting = false;
          alert(error.error || 'Error al actualizar venta');
        }
      });
    } else {
      this.ventaService.crearVenta(requestVenta).subscribe({
        next: () => {
          this.cargarVentas();
          this.cargarProductos();
          this.resetForm();
          this.submitting = false;
          alert('Venta registrada con éxito');
        },
        error: (error) => {
          console.error('Error al crear venta:', error);
          this.submitting = false;
          alert(error.error || 'Error al crear venta');
        }
      });
    }
  }

  editarVenta(venta: Venta) {
    this.ventaEditandoId = venta.id!;
    
    while (this.detallesArray.length !== 0) {
      this.detallesArray.removeAt(0);
    }
    
    this.formVenta.patchValue({
      usuarioId: venta.usuarioId
    });
    
    venta.detalles.forEach(detalle => {
      const grupo = this.fb.group({
        productoId: [detalle.productoId, Validators.required],
        cantidad: [detalle.cantidad, [Validators.required, Validators.min(1)]]
      });

      grupo.get('productoId')?.valueChanges.subscribe(() => this.cdr.detectChanges());
      grupo.get('cantidad')?.valueChanges.subscribe(() => this.cdr.detectChanges());

      this.detallesArray.push(grupo);
    });
  }

  resetForm() {
    this.ventaEditandoId = null;
    this.formVenta.reset();
    
    while (this.detallesArray.length !== 0) {
      this.detallesArray.removeAt(0);
    }
    
    this.agregarDetalle();
  }

  cancelarEdicion() {
    this.resetForm();
  }

  eliminarVenta(id: number) {
    if (confirm('¿Está seguro de eliminar esta venta?')) {
      this.ventaService.eliminarVenta(id).subscribe({
        next: () => {
          this.cargarVentas();
          this.cargarProductos();
          alert('Venta eliminada con éxito');
        },
        error: (error) => {
          console.error('Error al eliminar venta:', error);
          alert(error.error || 'Error al eliminar venta');
        }
      });
    }
  }

  filtrarPorUsuario() {
    if (this.filtroUsuario) {
      const usuarioId = parseInt(this.filtroUsuario);
      this.ventaService.getVentasPorUsuario(usuarioId).subscribe({
        next: (data) => {
          this.ventas = data;
        },
        error: (error) => {
          console.error('Error al filtrar ventas:', error);
          alert('Error al filtrar ventas');
        }
      });
    } else {
      this.cargarVentas();
    }
  }

  limpiarFiltro() {
    this.filtroUsuario = '';
    this.cargarVentas();
  }

  formatFecha(fecha: Date): string {
    return new Date(fecha).toLocaleString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}