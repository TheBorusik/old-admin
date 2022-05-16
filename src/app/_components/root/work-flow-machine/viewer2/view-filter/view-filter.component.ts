import {Component, Inject} from '@angular/core';
import {ViewerComponent2} from '../viewer.component';

@Component({
  selector: 'app-view-filter2',
  templateUrl: './view-filter.component.html',
  styleUrls: ['./view-filter.component.scss']
})
export class ViewFilterComponent2 {

  constructor(@Inject(ViewerComponent2) public viewer: ViewerComponent2) {
  }

}
