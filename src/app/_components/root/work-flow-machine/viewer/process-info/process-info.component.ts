import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {AppService} from '../../../../../_services/app/app.service';
import {Process, StageData, StageModel, StageNode, WfmService} from '../../../../../_services/wfm/wfm.service';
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
    this.wfm.getProcessModels().then(result => {
      this.wfm.Branch = {Name: result.Branch};
      this.wfm.PROCESSES_DATA = result.Models;
    })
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

  showProcessConfigure(name: string) {
    this.configureProcess(name);
  }

  showSubProcessConfigure(stage: StageData) {
    this.wfm.getStageInfo(stage.StageIndex, this.wfm.ProcessView.ProcessId, 'InitObject').then(context => {
      this.configureProcess(context['ProcessName']);
    }).catch(reject => {
      this.app.say('warn', 'Error: ' + reject, 100, null, null, 'OK');
    });
  }

  configureProcess(name: string) {
    const process = this.wfm.PROCESSES_DATA.find(x => x.Name == name);
    this.wfm.getProcessAssembly(process.Name)
      .then(assembly => {
        this.wfm.ProcessConfigureName = assembly.Name
        this.wfm.ProcessConfigureName = assembly.Name
        this.app.navigate('/home/wfm/configurator', assembly.Name);
      })
      .catch(e => {
        this.wfm.loadProcessAssembly(process.TypeName).then(assembly => {
          this.wfm.ProcessConfigureName = assembly.Name
          this.app.navigate('/home/wfm/configurator', assembly.Name);
        })
      })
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
    this.wfm.GetProcessDetail('Completed', this.wfm.ProcessView.ProcessId, null, lastStage.Data.Index).then(result => {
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
