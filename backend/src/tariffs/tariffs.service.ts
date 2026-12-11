import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tariff } from './tariff.entity';
import { UpdateTariffDto } from './dto/tariff.dto';

export interface TariffView {
  id: number;
  instalacionNueva: number;
  stbAdicional: number;
  adicionSolaStb: number;
  fallaReclamo: number;
  updatedAt: Date | null;
}

export const DEFAULT_TARIFF = {
  instalacionNueva: 160,
  stbAdicional: 20,
  adicionSolaStb: 60,
  fallaReclamo: 0,
};

@Injectable()
export class TariffsService {
  constructor(
    @InjectRepository(Tariff)
    private tariffRepo: Repository<Tariff>,
  ) {}

  async getEntity(): Promise<Tariff> {
    let tariff = await this.tariffRepo.findOne({ where: { id: 1 } });
    if (!tariff) {
      tariff = this.tariffRepo.create({ id: 1, ...DEFAULT_TARIFF });
      tariff = await this.tariffRepo.save(tariff);
    }
    return tariff;
  }

  async getView(): Promise<TariffView> {
    const t = await this.getEntity();
    return {
      id: t.id,
      instalacionNueva: Number(t.instalacionNueva),
      stbAdicional: Number(t.stbAdicional),
      adicionSolaStb: Number(t.adicionSolaStb),
      fallaReclamo: Number(t.fallaReclamo),
      updatedAt: t.updatedAt || null,
    };
  }

  async update(dto: UpdateTariffDto): Promise<TariffView> {
    const tariff = await this.getEntity();
    for (const campo of Object.keys(DEFAULT_TARIFF) as (keyof typeof DEFAULT_TARIFF)[]) {
      const valor = dto[campo];
      if (valor === undefined) continue;
      const numero = Number(valor);
      if (!Number.isFinite(numero) || numero < 0) {
        throw new BadRequestException(`El valor de "${campo}" debe ser >= 0`);
      }
      (tariff as unknown as Record<string, number>)[campo] = numero;
    }
    await this.tariffRepo.save(tariff);
    return this.getView();
  }

  /** Liquida en Bs y USD usando el exchangeRate del técnico asignado. */
  calcularPrecios(
    tariff: TariffView,
    tipoEvento: string,
    cantidadStb = 0,
    exchangeRate = 6.96,
  ): { bs: number; usd: number } {
    const stb = Math.max(0, Math.floor(Number(cantidadStb) || 0));
    const cambio = Number(exchangeRate) > 0 ? Number(exchangeRate) : 6.96;
    let bs: number;

    switch (tipoEvento) {
      case 'INSTALACION_CON_STB':
        bs = tariff.instalacionNueva + tariff.stbAdicional * Math.max(stb, 1);
        break;
      case 'ADICION_STB':
        bs = tariff.adicionSolaStb * Math.max(stb, 1);
        break;
      case 'FALLA_RECLAMO':
        bs = tariff.fallaReclamo;
        break;
      default:
        bs = tariff.instalacionNueva + tariff.stbAdicional * stb;
    }

    const bsRedondeado = Number(bs.toFixed(2));
    return { bs: bsRedondeado, usd: Number((bsRedondeado / cambio).toFixed(2)) };
  }
}
