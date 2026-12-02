import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  async obtenerCatalogo() {
    return this.prisma.catalogoBase.findMany({
      where: { activo: true },
      orderBy: { id: 'asc' },
    });
  }

  async crearModeloCatalogo(datos: { categoria: string; modelo: string; precioBase: number }) {
    const categoria = datos.categoria?.trim();
    const modelo = datos.modelo?.trim();
    const precioBase = Number(datos.precioBase);

    if (!categoria || !modelo) {
      throw new BadRequestException('La categoría y el nombre del modelo son obligatorios.');
    }
    if (isNaN(precioBase) || precioBase <= 0) {
      throw new BadRequestException('El precio base debe ser una cantidad mayor a \$0 MXN.');
    }

    return this.prisma.catalogoBase.create({
      data: {
        categoria,
        modelo,
        precioBase,
        activo: true,
      },
    });
  }

  async eliminarModeloCatalogo(id: number) {
    const modeloId = Number(id);
    if (isNaN(modeloId)) {
      throw new BadRequestException('ID de modelo inválido.');
    }
    return this.prisma.catalogoBase.delete({
      where: { id: modeloId },
    });
  }

  async obtenerPrecotizaciones() {
    return this.prisma.precotizacion.findMany({
      orderBy: { creadoEn: 'desc' },
    });
  }

  async generarPrecotizacion(datos: {
    catalogoId: number;
    vendedorNombre: string;
    vendedorContacto: string;
    estadoEstetico: string;
    funcionaAlCien: boolean;
    incluyeCajaAccesorios: boolean;
  }) {
    const vendedorNombre = datos.vendedorNombre?.trim();
    const vendedorContacto = datos.vendedorContacto?.trim();

    if (!vendedorNombre || !vendedorContacto) {
      throw new BadRequestException('El nombre y el medio de contacto del vendedor son obligatorios.');
    }

    const equipo = await this.prisma.catalogoBase.findUnique({
      where: { id: Number(datos.catalogoId) },
    });

    if (!equipo) {
      throw new NotFoundException('El modelo seleccionado no existe en el tabulador de CotiTech.');
    }

    const factores: Record<string, number> = {
      IMPECABLE: 1,
      DETALLES_LEVES: 0.85,
      DESGASTE_NOTABLE: 0.65,
    };

    const factorEstetico = factores[datos.estadoEstetico];
    if (!factorEstetico) {
      throw new BadRequestException('Estado estético no válido.');
    }

    const valorBaseAjustado =
      equipo.precioBase *
      factorEstetico *
      (datos.funcionaAlCien ? 1 : 0.5) *
      (datos.incluyeCajaAccesorios ? 1.05 : 1);

    const ofertaMinima = Math.max(50, Math.round((valorBaseAjustado * 0.9) / 10) * 10);
    const ofertaMaxima = Math.max(100, Math.round((valorBaseAjustado * 1.1) / 10) * 10);
    const folio = `CTZ-${Math.floor(10000 + Math.random() * 90000)}`;

    return this.prisma.precotizacion.create({
      data: {
        folio,
        catalogoId: equipo.id,
        modeloNombre: equipo.modelo,
        categoria: equipo.categoria,
        vendedorNombre,
        vendedorContacto,
        estadoEstetico: datos.estadoEstetico,
        funcionaAlCien: Boolean(datos.funcionaAlCien),
        incluyeCajaAccesorios: Boolean(datos.incluyeCajaAccesorios),
        ofertaMinima,
        ofertaMaxima,
        estatus: 'PENDIENTE',
      },
    });
  }

  async actualizarEstatusFolio(id: number, estatus: string) {
    const estatusPermitidos = ['PENDIENTE', 'ACEPTADO', 'RECHAZADO'];
    if (!estatusPermitidos.includes(estatus)) {
      throw new BadRequestException(`Estatus no permitido. Usa: ${estatusPermitidos.join(', ')}`);
    }

    return this.prisma.precotizacion.update({
      where: { id: Number(id) },
      data: { estatus },
    });
  }
}