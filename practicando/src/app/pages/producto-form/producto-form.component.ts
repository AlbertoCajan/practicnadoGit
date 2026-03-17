import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.css']
})
export class ProductoFormComponent implements OnInit {
  productos: Producto[] = [];
  formProducto!: FormGroup;
  productoEditandoId: number | null = null;
  submitting = false;
  loading = false;
  categorias: string[] = ['Electrónica', 'Ropa', 'Hogar', 'Deportes','Gamer', 'Juguetes', 'Libros', 'Otros'];
  filtroCategoria: string = '';
  stockEditando: { [key: number]: boolean } = {};

  constructor(
    private productoService: ProductoService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.formProducto = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      categoria: ['', Validators.required],
      stock: ['', [Validators.required, Validators.min(0)]],
      precio: ['', [Validators.required, Validators.min(0.01)]]  // ← AGREGAR PRECIO CON VALIDACIÓN
    });
    this.cargarProductos();
  }

  cargarProductos() {
    this.loading = true;
    this.productoService.getProductos().subscribe({
      next: (data) => {
        this.productos = data;
        this.loading = false;
      },
      error: (error) => {
        console.error("Error al cargar productos:", error);
        this.loading = false;
        alert('Error al cargar productos');
      }
    });
  }

  filtrarPorCategoria() {
    if (this.filtroCategoria) {
      this.loading = true;
      this.productoService.getProductosPorCategoria(this.filtroCategoria).subscribe({
        next: (data) => {
          this.productos = data;
          this.loading = false;
        },
        error: (error) => {
          console.error("Error al filtrar productos:", error);
          this.loading = false;
          alert('Error al filtrar productos');
        }
      });
    } else {
      this.cargarProductos();
    }
  }

  limpiarFiltro() {
    this.filtroCategoria = '';
    this.cargarProductos();
  }

  guardarProducto() {
    if (this.formProducto.invalid) {
      Object.keys(this.formProducto.controls).forEach(key => {
        this.formProducto.get(key)?.markAsTouched();
      });
      return;
    }

    this.submitting = true;
    const producto: Producto = {
      nombre: this.formProducto.value.nombre,
      categoria: this.formProducto.value.categoria,
      stock: this.formProducto.value.stock,
      precio: this.formProducto.value.precio  // ← ASEGURAR QUE SE ENVÍA EL PRECIO
    };

    if (this.productoEditandoId) {
      this.productoService.actualizarProducto(this.productoEditandoId, producto)
        .subscribe({
          next: () => {
            this.cargarProductos();
            this.formProducto.reset();
            this.productoEditandoId = null;
            this.submitting = false;
            alert('Producto actualizado con éxito');
          },
          error: (error) => {
            console.error("Error al actualizar:", error);
            this.submitting = false;
            alert(error.error || 'Error al actualizar producto');
          }
        });
    } else {
      this.productoService.crearProducto(producto).subscribe({
        next: () => {
          this.cargarProductos();
          this.formProducto.reset();
          this.submitting = false;
          alert('Producto creado con éxito');
        },
        error: (error) => {
          console.error("Error al crear:", error);
          this.submitting = false;
          alert(error.error || 'Error al crear producto');
        }
      });
    }
  }

  editarProducto(producto: Producto) {
    this.productoEditandoId = producto.id!;
    this.formProducto.patchValue({
      nombre: producto.nombre,
      categoria: producto.categoria,
      stock: producto.stock,
      precio: producto.precio  // ← AGREGAR PRECIO AL EDITAR
    });
  }

  cancelarEdicion() {
    this.productoEditandoId = null;
    this.formProducto.reset();
  }

  iniciarEdicionStock(producto: Producto) {
    this.stockEditando[producto.id!] = true;
  }

  actualizarStock(producto: Producto, nuevoStock: string) {
    const stock = parseInt(nuevoStock, 10);
    
    if (stock >= 0) {
      this.productoService.actualizarStock(producto.id!, stock).subscribe({
        next: (productoActualizado) => {
          const index = this.productos.findIndex(p => p.id === producto.id);
          if (index !== -1) {
            this.productos[index] = productoActualizado;
          }
          this.stockEditando[producto.id!] = false;
          alert('Stock actualizado con éxito');
        },
        error: (error) => {
          console.error("Error al actualizar stock:", error);
          alert(error.error || 'Error al actualizar stock');
        }
      });
    }
  }

  cancelarEdicionStock(productoId: number) {
    this.stockEditando[productoId] = false;
  }

  eliminarProducto(id: number) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productoService.eliminarProducto(id).subscribe({
        next: () => {
          this.cargarProductos();
          alert('Producto eliminado con éxito');
        },
        error: (error) => {
          console.error("Error al eliminar:", error);
          alert('Error al eliminar producto');
        }
      });
    }
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'stock-agotado';
    if (stock <= 5) return 'stock-bajo';
    return 'stock-normal';
  }
}