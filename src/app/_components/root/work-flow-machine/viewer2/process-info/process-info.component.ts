import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {Process, ProcessInfo, StageData, WfmService2} from '../../../../../_services/wfm/wfm.service2';
import {MatTableDataSource} from '@angular/material/table';
import {ViewerComponent2} from '../viewer.component';
import {NestedTreeControl} from '@angular/cdk/tree';
import {WfmService} from "../../../../../_services/wfm/wfm.service";

@Component({
  selector: 'app-process-info',
  templateUrl: './process-info.component.html',
  styleUrls: ['./process-info.component.scss']
})
export class ProcessInfoComponent2 implements OnInit, OnDestroy {
  treeControl = new NestedTreeControl<StageData>(node => node.Childes);
  treeRepeatsControl = new NestedTreeControl<StageData>(node => node.Childes);
  stageDataSource = new MatTableDataSource<StageData>([]);
  stageRepeatsDataSource = new MatTableDataSource<StageData>([]);
  displayedColumns: string[] = [
    'Index', 'Name',
    'Elapsed', 'Additional',
    'ProcessingStatus', 'Action'
  ];

  constructor(@Inject(ViewerComponent2) public viewer: ViewerComponent2, public app: AppService, public wfm2: WfmService2, public wfm: WfmService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.wfm2.linesPositionUpdate();
      });
    }
  }

  hasChild = (_: number, node: StageData) => !!node.Childes && node.Childes.length > 0;

  ngOnInit(): void {
    if (this.wfm2.ProcessView && this.wfm2.ProcessView.Stages) {
      this.stageDataSource = new MatTableDataSource<StageData>(this.wfm2.ProcessView.Stages);
      this.treeControl.dataNodes = this.wfm2.ProcessView.Stages;
    }

    if (this.wfm2.ProcessChildViews) {
      this.stageRepeatsDataSource = new MatTableDataSource<StageData>(this.wfm2.ProcessChildViews);
      this.treeRepeatsControl.dataNodes = this.wfm2.ProcessChildViews;
    }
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

  showProcessConfigure(name: string, version: string) {
    // const self = this.wfm2.ProcessView;
    const process = {Name: name} as Process;
    this.wfm.getProcessConfiguration(process, version).then(result => {
      this.wfm.SearchValue = result.Name;
      const id = result.Name.replace(/\s/g, '') + '-' + version;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + version;
      this.app.navigate('/home/wfm/configurator', id);
      // setTimeout(() => {
      //   this.wfm2.ProcessView = self;
      // }, 100);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  goBack() {
    this.app.navigate('/home/wfm/viewer2/');
    this.wfm2.ProcessView = null;
    this.wfm2.ProcessViewName = null;
    setTimeout(() => {
      this.viewer.updateTable();
    }, 100);
  }

  ngOnDestroy() {
    this.wfm2.ProcessView = null;
    this.wfm2.ProcessViewName = null;
    this.wfm2.ProcessChildViews = null;
  }
}
