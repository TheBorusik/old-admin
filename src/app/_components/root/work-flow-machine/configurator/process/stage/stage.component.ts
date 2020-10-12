import {Component, OnDestroy, OnInit} from '@angular/core';
import {AdminAreaService, WfmProcess, WfmProcessVersion} from '../../../../../../_services/adminArea/admin-area.service';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import * as CodeMirror from 'codemirror';
import {Observable} from 'rxjs';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'app-stage',
  templateUrl: './stage.component.html',
  styleUrls: ['./stage.component.scss']
})
export class StageComponent implements OnInit, OnDestroy {
  objectKeys = Object.keys;

  CommandForm: FormGroup;
  ProcessForm: FormGroup;
  EventForm: FormGroup;
  dictionary = {return: new Array<string>()};

  filteredProcessName: Observable<WfmProcess[]>;
  Versions: WfmProcessVersion[] = [];
  filteredProcessVersion: Observable<WfmProcessVersion[]>;

  constructor(public app: AppService, public adminArea: AdminAreaService, private formBuilder: FormBuilder) {

    CodeMirror.registerHelper('hint', 'return ', (cm) => {
      return {
        from: cm.getDoc().getCursor(),
        to: cm.getDoc().getCursor(),
        list: ['hints.return']
      };
    });
  }

  ngOnInit(): void {
    if (!this.adminArea.wfmStageConfigure) {
      this.goBack();
    } else {
      this.adminArea.lineRemove();
    }
    switch (this.adminArea.wfmStage['Type']) {
      case 'Command': {
        this.CommandForm = this.formBuilder.group({
          CommandName: [{
            value: this.adminArea.wfmStage['CommandName'],
            disabled: this.adminArea.wfmProcess.Locked
          }, Validators.required]
        });
        break;
      }
      case 'SubStart': {
        this.ProcessForm = this.formBuilder.group({
          ProcessName: [{
            value: this.adminArea.wfmStage['ProcessName'],
            disabled: this.adminArea.wfmProcess.Locked
          }, Validators.required],
          ProcessVersion: [{
            value: this.adminArea.wfmStage['ProcessVersion'],
            disabled: this.adminArea.wfmProcess.Locked
          }, Validators.required]
        });
        this.adminArea.WFM_PROCESSES_DATA.forEach(item => {
          if (item.Name === this.ProcessForm.get('ProcessName').value) {
            this.Versions = item.Versions;
          }
        });
        this.filteredProcessName = this.ProcessForm.get('ProcessName').valueChanges.pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value.Name),
          map(name => name ? this._ProcessName(name) : this.adminArea.WFM_PROCESSES_DATA.slice())
        );
        break;
      }
      case 'Event': {
        this.EventForm = this.formBuilder.group({
          EventName: [{
            value: this.adminArea.wfmStage['EventName'],
            disabled: this.adminArea.wfmProcess.Locked
          }, Validators.required],
          NextStageName: [{
            value: this.adminArea.wfmStage['NextStageName'],
            disabled: this.adminArea.wfmProcess.Locked
          }, Validators.required]
        });
        break;
      }
    }
    Object.keys(this.adminArea.wfmProcess.ProcessConfig.Stages).forEach(stage => {
      if (stage !== this.adminArea.wfmStageConfigure) {
        this.dictionary.return.push('\"' + stage + '\"');
      }
    });
    const hints = this.dictionary;

    CodeMirror.commands['autocomplete'] = function(cm, getHints, options) {
      const value = cm.getDoc().getLine(cm.getDoc().getCursor().line);
      if (value.match('return\\s+$')) {
        options = {
          hint: () => {
            return {
              from: cm.getDoc().getCursor(),
              to: cm.getDoc().getCursor(),
              list: hints.return
            };
          }
        };
        CodeMirror.showHint(cm, getHints, options);
      } else {
        options = undefined;
        CodeMirror.showHint(cm, getHints, options);
      }
    };
  }

  goBack() {
    switch (this.adminArea.wfmStage['Type']) {
      case 'Command': {
        this.adminArea.wfmStage['CommandName'] = this.CommandForm.get('CommandName').value;
        break;
      }
      case 'SubStart': {
        this.adminArea.wfmStage['ProcessName'] = this.ProcessForm.get('ProcessName').value;
        this.adminArea.wfmStage['ProcessVersion'] = this.ProcessForm.get('ProcessVersion').value;
        break;
      }
      case 'Event': {
        this.adminArea.wfmStage['EventName'] = this.EventForm.get('EventName').value;
        this.adminArea.wfmStage['NextStageName'] = this.EventForm.get('NextStageName').value;
        break;
      }
    }
    this.app.navigate('/home/wfm/configurator/' + this.adminArea.wfmProcessConfigure.replace(/\s/g, ''));
  }

  remove() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Stage "' + this.adminArea.wfmStageConfigure + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.adminArea.deleteStage(this.adminArea.wfmStageConfigure);
        this.goBack();
      }
    });
  }

  ngOnDestroy() {
    this.adminArea.wfmStageConfigure = null;
    if (this.adminArea.wfmProcessConfigure) {
      this.adminArea.getStageReturns();
      setTimeout(() => {
        this.adminArea.lineCreate();
      }, 100);
    }
  }

  private _ProcessName(value: string): WfmProcess[] {
    const filterValue = value.toLowerCase();
    this.adminArea.WFM_PROCESSES_DATA.forEach(item => {
      if (item.Name === value) {
        this.Versions = item.Versions;
      }
    });
    this.filteredProcessVersion = this.ProcessForm.get('ProcessVersion').valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? value : value.Version),
      map(version => version ? this._ProcessVersion(version) : this.Versions.slice())
    );
    this.ProcessForm.get('ProcessVersion').setValue('');
    return this.adminArea.WFM_PROCESSES_DATA.filter(option => option.Name.toLowerCase().indexOf(filterValue) === 0);
  }

  private _ProcessVersion(value: string): WfmProcessVersion[] {
    const filterValue = value.toLowerCase();
    return this.Versions.filter(option => option.Version.toLowerCase().indexOf(filterValue) === 0);
  }
}
