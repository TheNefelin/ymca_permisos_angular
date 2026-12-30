import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { ToastService } from '@core/services/toast-service';
import { CollaboratorImportResult } from '@features/configuration/models/configuration-models';
import { ConfigurationService } from '@features/configuration/services/configuration-service';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { saveBlob } from '@shared/utils/download';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [ButtonComponent, MessageErrorComponent],
  selector: 'app-configuration-page',
  templateUrl: './configuration-page.html',
})
export class ConfigurationPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly configurationService = inject(ConfigurationService);
  private readonly toastService = inject(ToastService);

  //-- STATES ---------------------------------------------------------------
  protected readonly fileName = signal<string | null>(null);
  protected readonly fileContent = signal<string | null>(null);
  protected readonly isImporting = signal<boolean>(false);
  protected readonly result = signal<CollaboratorImportResult | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly exportEntities = [
    { value: 'collaborators', label: 'Colaboradores' },
    { value: 'permissions', label: 'Permisos' },
    { value: 'permission_details', label: 'Detalles de permiso' },
    { value: 'work_places', label: 'Lugares de trabajo' },
    { value: 'areas', label: 'Áreas' },
    { value: 'union_status', label: 'Sindicatos' },
    { value: 'users', label: 'Usuarios' },
    { value: 'user_roles', label: 'Roles' },
  ];
  protected readonly selectedExport = signal<string>('collaborators');

  //-- HANDLERS -------------------------------------------------------------
  protected async onFileChange(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      this.fileName.set(null);
      this.fileContent.set(null);
      return;
    }
    this.fileName.set(file.name);
    this.fileContent.set(await file.text());
    this.result.set(null);
    this.errorMessage.set(null);
  }

  protected onImport(): void {
    const content = this.fileContent();
    if (!content) {
      this.errorMessage.set('Selecciona un archivo CSV');
      return;
    }

    this.isImporting.set(true);
    this.errorMessage.set(null);
    this.result.set(null);

    this.configurationService.importCollaborators(content)
      .pipe(finalize(() => this.isImporting.set(false)))
      .subscribe({
        next: (result) => {
          this.result.set(result);
          this.toastService.show(
            `Importación terminada: ${result.created} creados, ${result.updated} actualizados`,
          );
        },
        error: (error) => this.errorMessage.set(this.describe(error)),
      });
  }

  protected onDownloadTemplate(): void {
    this.configurationService.getCollaboratorImportTemplate().subscribe({
      next: ({ content }) => {
        // BOM UTF-8 explícito: Excel lee los acentos bien (con ';' separa columnas).
        const text = content.startsWith('\ufeff') ? content : `\ufeff${content}`;
        const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'plantilla-colaboradores.csv';
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (error) => this.errorMessage.set(this.describe(error)),
    });
  }

  protected onExportChange(event: Event): void {
    this.selectedExport.set((event.target as HTMLSelectElement).value);
  }

  protected onExportEntity(): void {
    const entity = this.selectedExport();
    this.configurationService.exportEntity(entity).subscribe({
      next: (blob) => saveBlob(blob, `${entity}.csv`),
      error: (error) => this.errorMessage.set(this.describe(error)),
    });
  }

  protected onExportAll(): void {
    this.configurationService.exportAll().subscribe({
      next: (blob) => saveBlob(blob, 'ymca_datos.zip'),
      error: (error) => this.errorMessage.set(this.describe(error)),
    });
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
