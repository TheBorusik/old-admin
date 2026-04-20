import {Component, Inject} from '@angular/core';
import {ViewerComponent} from '../viewer.component';

@Component({
  selector: 'app-view-filter',
  templateUrl: './view-filter.component.html',
  styleUrls: ['./view-filter.component.scss']
})
export class ViewFilterComponent {
  constructor(@Inject(ViewerComponent) public viewer: ViewerComponent) {
  }

}
