import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuarioService } from '../../services/usuario.service';
import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.component.html',
  styleUrls: ['./usuario-form.component.css']
})
export class UsuarioFormComponent implements OnInit {
  usuarios: Usuario[] = [];
  formUsuario!: FormGroup;
  usuarioEditandoId: number | null = null;
  submitting = false;
  loading = false;

  constructor(
    private usuarioService: UsuarioService, 
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.formUsuario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      edad: ['', [Validators.required, Validators.min(1), Validators.max(120)]]
    });
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.loading = true;
    this.usuarioService.getUsuarios().subscribe({
      next: (data) => {
        console.log("Usuarios recibidos:", data);
        this.usuarios = data;
        this.loading = false;
      },
      error: (error) => {
        console.error("Error al cargar usuarios:", error);
        this.loading = false;
        // Aquí podrías mostrar un mensaje de error al usuario
      }
    });
  }

  guardarUsuario() {
    if (this.formUsuario.invalid) {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.formUsuario.controls).forEach(key => {
        this.formUsuario.get(key)?.markAsTouched();
      });
      return;
    }

    this.submitting = true;
    const usuario: Usuario = this.formUsuario.value;

    if (this.usuarioEditandoId) {
      this.usuarioService.actualizarUsuario(this.usuarioEditandoId, usuario)
        .subscribe({
          next: () => {
            this.cargarUsuarios();
            this.formUsuario.reset();
            this.usuarioEditandoId = null;
            this.submitting = false;
            this.showNotification('Usuario actualizado con éxito', 'success');
          },
          error: (error) => {
            console.error("Error al actualizar:", error);
            this.submitting = false;
            this.showNotification('Error al actualizar usuario', 'error');
          }
        });
    } else {
      this.usuarioService.crearUsuario(usuario).subscribe({
        next: (res) => {
          console.log("Usuario creado:", res);
          this.cargarUsuarios();
          this.formUsuario.reset();
          this.submitting = false;
          this.showNotification('Usuario creado con éxito', 'success');
          
          // Scroll suave al nuevo usuario
          setTimeout(() => {
            const newRow = document.querySelector('.table-row');
            newRow?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
        },
        error: (error) => {
          console.error("Error al crear:", error);
          this.submitting = false;
          this.showNotification('Error al crear usuario', 'error');
        }
      });
    }
  }

  editarUsuario(usuario: Usuario) {
    this.usuarioEditandoId = usuario.id!;
    this.formUsuario.patchValue({
      nombre: usuario.nombre,
      email: usuario.email,
      edad: usuario.edad
    });
    
    // Scroll suave al formulario
    setTimeout(() => {
      document.querySelector('.form-card')?.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }, 100);
  }

  cancelarEdicion() {
    this.usuarioEditandoId = null;
    this.formUsuario.reset();
  }

  private showNotification(message: string, type: 'success' | 'error') {
    // Aquí puedes implementar notificaciones con una librería como ngx-toastr
    // o crear tu propio sistema de notificaciones
    console.log(`[${type}] ${message}`);
    
    // Por ahora usaremos alert, pero recomendaría implementar algo más elegante
    // alert(message);
  }
}