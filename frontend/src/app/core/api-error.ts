import { HttpErrorResponse } from '@angular/common/http';

// Converte um erro da API numa mensagem para o utilizador
export function apiError(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Não foi possível contactar a API.';
  if (error.status === 403) return 'Não tem permissão para esta operação.';
  if (error.error?.message) return error.error.message;
  if (error.error?.errors) return 'Dados inválidos. Verifique os campos.';
  return 'Ocorreu um erro. Tente novamente.';
}
