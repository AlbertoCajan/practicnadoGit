import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms'; 

import { UsuarioFormComponent } from './pages/usuario-form/usuario-form.component';
import { ProductoFormComponent } from './pages/producto-form/producto-form.component';
import { VentaFormComponent } from './pages/venta-form/venta-form.component';

@NgModule({
  declarations: [
    AppComponent,
    UsuarioFormComponent,
    ProductoFormComponent,
    VentaFormComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule 
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }