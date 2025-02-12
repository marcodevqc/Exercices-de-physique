import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SessionActiviteService {

  private sessionKey = 'teacherFormData';

  // Set the session data for a specific route
  setSessionData(route: string, data: any): void {
    const currentData = this.getSessionData('') || {};  
    currentData[route] = data;  
    sessionStorage.setItem(this.sessionKey, JSON.stringify(currentData));  
  }

  // Get the session data for a specific route
  getSessionData(route: string): any {
    const data = sessionStorage.getItem(this.sessionKey);
    if (data) {
      const parsedData = JSON.parse(data);  
      return route ? parsedData[route] || null : parsedData;  
    }
    return null; 
  }

  // Clear the session data for a specific route
  clearSessionData(route: string): void {
    const currentData = this.getSessionData('');  
    if (currentData && currentData[route]) {
      delete currentData[route];  
      sessionStorage.setItem(this.sessionKey, JSON.stringify(currentData));  
    }
  }
}
