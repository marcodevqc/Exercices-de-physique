import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CalculateLatexRequest {
  Expression: string;
  Symboles: Record<string, number>;
}

export interface CalculateLatexResponse {
  errorType: string;
  [x: string]: string;
  result: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class LatexService {
  private apiUrl = 'https://localhost:7117/LatexComputing';

  constructor(private http: HttpClient) { }

  calculateLatex(data: CalculateLatexRequest, nombreApresVirgule: number): Observable<CalculateLatexResponse> {
    const params = new HttpParams().set('json', JSON.stringify(data));
    return this.http.get<CalculateLatexResponse>(this.apiUrl, { params, withCredentials: true })
      .pipe(
        map(response => {
          if (response.result) {
            const roundedResult = Number(parseFloat(response.result).toFixed(nombreApresVirgule));
            response.result = roundedResult.toString();
          }
          return response;
        })
      );
  }
}
