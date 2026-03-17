import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UsuarioFormComponent } from './pages/usuario-form/usuario-form.component';
import { ProductoFormComponent } from './pages/producto-form/producto-form.component';
import { VentaFormComponent } from './pages/venta-form/venta-form.component'; // ← NUEVO

const routes: Routes = [
  { path: '', redirectTo: '/usuarios', pathMatch: 'full' },
  { path: 'usuarios', component: UsuarioFormComponent },
  { path: 'productos', component: ProductoFormComponent },
  { path: 'ventas', component: VentaFormComponent } // ← NUEVA RUTA
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }