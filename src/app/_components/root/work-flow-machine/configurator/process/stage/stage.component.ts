import {Component, OnDestroy, OnInit} from '@angular/core';
import {WfmProcess, WfmProcessVersion} from '../../../../../../_services/adminArea/admin-area.service';
import {AppService} from '../../../../../../_services/app/app.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import * as CodeMirror from 'codemirror';
import {Observable} from 'rxjs';
import {map, startWith} from 'rxjs/operators';
import {WfmService} from '../../../../../../_services/wfm/wfm.service';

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

  constructor(public app: AppService, public wfm: WfmService, private formBuilder: FormBuilder) {

    CodeMirror.registerHelper('hint', 'return ', (cm) => {
      return {
        from: cm.getDoc().getCursor(),
        to: cm.getDoc().getCursor(),
        list: ['hints.return']
      };
    });
  }

  ngOnInit(): void {
    if (!this.wfm.StageConfigure) {
      this.goBack();
    } else {
      this.wfm.lineRemove();
    }
    switch (this.wfm.Stage['Type']) {
      case 'Command': {
        this.CommandForm = this.formBuilder.group({
          CommandName: [{
            value: this.wfm.Stage['CommandName'],
            disabled: this.wfm.Process.Locked
          }, Validators.required]
        });
        break;
      }
      case 'SubStart': {
        this.ProcessForm = this.formBuilder.group({
          ProcessName: [{
            value: this.wfm.Stage['ProcessName'],
            disabled: this.wfm.Process.Locked
          }, Validators.required],
          ProcessVersion: [{
            value: this.wfm.Stage['ProcessVersion'],
            disabled: this.wfm.Process.Locked
          }, Validators.required]
        });
        this.wfm.PROCESSES_DATA.forEach(item => {
          if (item.Name === this.ProcessForm.get('ProcessName').value) {
            this.Versions = item.Versions;
          }
        });
        this.filteredProcessName = this.ProcessForm.get('ProcessName').valueChanges.pipe(
          startWith(''),
          map(value => typeof value === 'string' ? value : value.Name),
          map(name => name ? this._ProcessName(name) : this.wfm.PROCESSES_DATA.slice())
        );
        break;
      }
      case 'Event': {
        this.EventForm = this.formBuilder.group({
          EventName: [{
            value: this.wfm.Stage['EventName'],
            disabled: this.wfm.Process.Locked
          }, Validators.required],
          NextStageName: [{
            value: this.wfm.Stage['NextStageName'],
            disabled: this.wfm.Process.Locked
          }, Validators.required]
        });
        break;
      }
    }
    Object.keys(this.wfm.Process.ProcessConfig.Stages).forEach(stage => {
      if (stage !== this.wfm.StageConfigure) {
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
    switch (this.wfm.Stage['Type']) {
      case 'Command': {
        this.wfm.Stage['CommandName'] = this.CommandForm.get('CommandName').value;
        break;
      }
      case 'SubStart': {
        this.wfm.Stage['ProcessName'] = this.ProcessForm.get('ProcessName').value;
        this.wfm.Stage['ProcessVersion'] = this.ProcessForm.get('ProcessVersion').value;
        break;
      }
      case 'Event': {
        this.wfm.Stage['EventName'] = this.EventForm.get('EventName').value;
        this.wfm.Stage['NextStageName'] = this.EventForm.get('NextStageName').value;
        break;
      }
    }
    this.app.navigate('/home/wfm/configurator/' + this.wfm.ProcessConfigure.replace(/\s/g, ''));
  }

  remove() {
    const dialog = this.app.dialogue('SubmitWarn', 'delete_forever',
      'Delete Stage "' + this.wfm.StageConfigure + '" ?', null, null, {Submit: 'Delete'});
    dialog.afterClosed().subscribe(() => {
      if (dialog.componentInstance.Submit) {
        this.wfm.deleteStage(this.wfm.StageConfigure);
        this.goBack();
      }
    });
  }

  ngOnDestroy() {
    this.wfm.StageConfigure = null;
    if (this.wfm.ProcessConfigure) {
      this.wfm.getStageReturns();
      setTimeout(() => {
        this.wfm.lineCreate();
      }, 100);
    }
  }

  private _ProcessName(value: string): WfmProcess[] {
    const filterValue = value.toLowerCase();
    this.wfm.PROCESSES_DATA.forEach(item => {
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
    return this.wfm.PROCESSES_DATA.filter(option => option.Name.toLowerCase().indexOf(filterValue) === 0);
  }

  private _ProcessVersion(value: string): WfmProcessVersion[] {
    const filterValue = value.toLowerCase();
    return this.Versions.filter(option => option.Version.toLowerCase().indexOf(filterValue) === 0);
  }
}
