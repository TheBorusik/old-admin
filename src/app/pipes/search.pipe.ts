import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'search'
})
export class SearchPipe implements PipeTransform {

  transform(items: any[], props: string[], searchTxt: string): any[] {
    if(!items || !items.length) return items;
    if(!searchTxt || !searchTxt.length) return items;
    return items?.filter(item => props.some(p => item[p]?.toString().toLowerCase().includes(searchTxt.toLowerCase())));
  }

}
