import {AfterViewInit, Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {Process, StageData, WfmService} from '../../../../../_services/wfm/wfm.service';
import {MatTableDataSource} from '@angular/material/table';
import {ViewerComponent} from '../viewer.component';
import {NestedTreeControl} from '@angular/cdk/tree';

@Component({
  selector: 'app-process-info',
  templateUrl: './process-info.component.html',
  styleUrls: ['./process-info.component.scss']
})
export class ProcessInfoComponent implements OnInit, AfterViewInit, OnDestroy {
  treeControl = new NestedTreeControl<StageData>(node => node.Childes);
  stageDataSource = new MatTableDataSource<StageData>([]);
  displayedColumns: string[] = [
    'Index', 'Name',
    'Elapsed', 'Additional',
    'ProcessingStatus', 'Action'
  ];

//   NextStageName: string,
//   BeginTimeStamp: string,
//   EndTimeStamp: string,
//   NextStageIndex: number,
//   PrevStageIndex: number,
//   SubStartIndex: number,

  constructor(@Inject(ViewerComponent) public viewer: ViewerComponent, public app: AppService, public wfm: WfmService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.wfm.linesUpdate();
      });
    }
  }

  hasChild = (_: number, node: StageData) => !!node.Childes && node.Childes.length > 0;

  ngOnInit(): void {
    if (this.wfm.ProcessView && this.wfm.ProcessView.Stages) {
      this.stageDataSource = new MatTableDataSource<StageData>(this.wfm.ProcessView.Stages);
    }
  }

  ngAfterViewInit() {
    // if (this.wfm.ProcessView && this.wfm.ProcessView.Stages) {
    //   this.stageDataSource = new MatTableDataSource<StageData>(this.wfm.ProcessView.Stages);
    // }
  }

  showContext(context: object, title?: string, subtitle?: string) {
    this.app.dialogue('CodeMirror', 'code',
      title, subtitle, null, {
        CodeMirror: JSON.stringify(context, null, 2),
        width: '70%',
        height: '70%',
        disableClose: false
      });
  }

  showProcessConfigure(Process) {
    const self = this.wfm.ProcessView;
    const process = {
      Name: Process.ProcessName
    } as Process;
    this.wfm.getProcessConfiguration(process, Process.ProcessVersion).then(result => {
      this.wfm.SearchValue = result.Name;
      const id = result.Name.replace(/\s/g, '') + '-' + Process.ProcessVersion;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + Process.ProcessVersion;
      this.app.navigate('/home/wfm/configurator', id);
      setTimeout(() => {
        this.wfm.ProcessView = self;
      }, 100);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  goBack() {
    this.app.navigate('/home/wfm/viewer/');
    this.wfm.ProcessView = null;
    this.wfm.ProcessViewName = null;
    setTimeout(() => {
      this.viewer.updateTable();
    }, 100);
  }

  ngOnDestroy() {
    this.wfm.ProcessView = null;
    this.wfm.ProcessViewName = null;
  }
}
