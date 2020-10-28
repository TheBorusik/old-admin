import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {StageData, ViewProcess, WfmService} from '../../../../../_services/wfm/wfm.service';
import {MatTableDataSource} from '@angular/material/table';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-process-info',
  templateUrl: './process-info.component.html',
  styleUrls: ['./process-info.component.scss']
})
export class ProcessInfoComponent implements OnInit, AfterViewInit, OnDestroy {
  objectKeys = Object.keys;
  stageDataSource = new MatTableDataSource<StageData>([]);

  displayedColumns: string[] = [
    'Index', 'Name',
    'WfmElapsed', 'ProcessingStatus'
  ];

//   PreProcessingData: string,
//   PostProcessingData: string,
//   ContextDiff: string,
//   SessionDiff: string,
//   NextStageName: string,
//   BeginTimeStamp: string,
//   EndTimeStamp: string,
//   Elapsed: string,
//   WfmElapsed: string,
//   NextStageIndex: number,
//   PrevStageIndex: number,
//   SubStartIndex: number,
//   ManualControlCause: string // !!! InternalExceptionDTO ???,


  @ViewChild('stagesSort', {static: true}) stagesSort: MatSort;
  constructor(public app: AppService, public wfm: WfmService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.wfm.linesUpdate();
      });
    }
  }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.stageDataSource = new MatTableDataSource<StageData>(this.wfm.ProcessView.Stages);
    this.stageDataSource.sort = this.stagesSort;
  }

  goBack() {
    this.app.navigate('/home/wfm/viewer/');
    this.wfm.ProcessViewName = null;
  }

  ngOnDestroy() {
    this.wfm.ProcessViewName = null;
  }
}
