import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CalculateLatexRequest, CalculateLatexResponse, LatexService } from './mathcomputing.service';

describe('LatexService', () => {
  let service: LatexService;
  let httpMock: HttpTestingController;
  const apiUrl = 'https://localhost:7117/LatexComputing';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LatexService]
    });
    service = TestBed.inject(LatexService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return a rounded result when calculateLatex is called', () => {
    const requestData: CalculateLatexRequest = {
      Expression: 'x^2 + y^2',
      Symboles: { x: 2, y: 3 }
    };

    const mockResponse: CalculateLatexResponse = {
        result: '13.456789',
        errorType: '',
        message: ''
    };

    const nombreApresVirgule = 2;  

    service.calculateLatex(requestData, nombreApresVirgule).subscribe(response => {
      expect(response.result).toEqual('13.46');
    });


    const req = httpMock.expectOne((request) =>
      request.url === apiUrl &&
      request.params.get('json') === JSON.stringify(requestData)
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle errors correctly when calculateLatex is called', () => {
    const requestData: CalculateLatexRequest = {
      Expression: 'x^2 + z^2',
      Symboles: { x: 2, z: 3 }
    };

    const mockErrorResponse = {
      status: 400,
      statusText: 'Bad Request'
    };

    const nombreApresVirgule = 2; 

    service.calculateLatex(requestData, nombreApresVirgule).subscribe(
      () => fail('should have failed with the 400 error'),
      (error) => {
        expect(error.status).toEqual(400);
      }
    );


    const req = httpMock.expectOne((request) =>
      request.url === apiUrl &&
      request.params.get('json') === JSON.stringify(requestData)
    );
    expect(req.request.method).toBe('GET');
    req.flush(null, mockErrorResponse);
  });

});
