import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {Process,  StageNode, WfmService} from '../../../../../_services/wfm/wfm.service';
import {MatTableDataSource} from '@angular/material/table';
import {ViewerComponent} from '../viewer.component';
import {NestedTreeControl} from '@angular/cdk/tree';

@Component({
  selector: 'app-process-info',
  templateUrl: './process-info.component.html',
  styleUrls: ['./process-info.component.scss']
})
export class ProcessInfoComponent implements OnInit, OnDestroy {
  treeControl = new NestedTreeControl<StageNode>(node => node.Children);
  treeRepeatsControl = new NestedTreeControl<StageNode>(node => node.Children);
  stageDataSource = new MatTableDataSource<StageNode>([]);
  stageRepeatsDataSource = new MatTableDataSource<StageNode>([]);
  displayedColumns: string[] = [
    'Index', 'Name',
    'Elapsed', 'Additional',
    'ProcessingStatus', 'Action'
  ];

  constructor(@Inject(ViewerComponent) public viewer: ViewerComponent, public app: AppService, public wfm: WfmService) {
    if (this.app.wrapper) {
      this.app.wrapper['elementRef'].nativeElement.addEventListener('scroll', () => {
        this.wfm.linesPositionUpdate();
      });
    }
  }
  hasChild = (_: number, node: StageNode) => !!node.Children && node.Children.length > 0;

  ngOnInit(): void {
    if (this.wfm.ProcessView && this.wfm.ProcessView.Stages) {
      this.stageDataSource = new MatTableDataSource<StageNode>(this.wfm.ProcessView.Stages);
      this.treeControl.dataNodes = this.wfm.ProcessView.Stages;
    }
    if (this.wfm.ProcessChildViews) {
      this.stageRepeatsDataSource = new MatTableDataSource<StageNode>(this.wfm.ProcessChildViews);
      this.treeRepeatsControl.dataNodes = this.wfm.ProcessChildViews;
    }
  }

  showInfo(context: object, title?: string, subtitle?: string) {
    this.app.dialogue('CodeMirror', 'code',
      title, subtitle, null, {
        CodeMirror: JSON.stringify(context, null, 2),
        width: '70%',
        height: '70%',
        disableClose: false
      });
  }

  showStageInfo(stageIndex: number, subject: string, title?: string, subtitle?: string) {
    this.wfm.getStageInfo(stageIndex, this.wfm.ProcessView.ProcessId, subject).then(context => {
      this.app.dialogue('CodeMirror', 'code',
        title, subtitle, null, {
          CodeMirror: JSON.stringify(context, null, 2),
          width: '70%',
          height: '70%',
          disableClose: false
        });
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  showProcessConfigure(name: string, version: string) {
    const self = this.wfm.ProcessView;
    const process = {Name: name} as Process;
    this.wfm.getProcessConfiguration(process, version).then(result => {
      this.wfm.SearchValue = result.Name;
      const id = result.Name.replace(/\s/g, '') + '-' + version;
      this.wfm.ProcessConfigureName = result.Name + ' - ' + version;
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

  getNextStages() {
    const lastStage = [...this.wfm.ProcessView.Stages].pop();
    this.wfm.GetProcessDetail('Completed', this.wfm.ProcessView.ProcessId, null, lastStage.Data.StageIndex).then(result => {
      const stages = [...this.wfm.ProcessView.Stages];
      stages.push(...result.Stages);
      this.wfm.ProcessView.Stages = stages;
      this.wfm.ProcessView.HasStages = result.HasStages;
      this.stageDataSource = new MatTableDataSource<StageNode>(this.wfm.ProcessView.Stages);
      this.treeControl.dataNodes = this.wfm.ProcessView.Stages;
    })
  }

  ngOnDestroy() {
    this.wfm.ProcessView = null;
    this.wfm.ProcessViewName = null;
    this.wfm.ProcessChildViews = null;
  }
}
