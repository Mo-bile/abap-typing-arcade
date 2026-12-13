import Problem from "./item/problem.js";
import Dialogue from "./item/dialogue.js";
import TypingInput from "../../shared/typing-input.js";
//도킹
import Dinosaur from "./item/dinosaur.js";
import Boy from "./item/boy.js"

export default class RacingCanvas{

    constructor(){

        //bgm
        this.bgm = new Audio("./mp/bgm.mp3");
        // this.bgm.autoplay = true;
        


        this.dom = document.querySelector(".racing_canvas");

        this.bg = document.querySelector("#bg");
        
        /** @type {CanvasRenderingContext2D} */ 
        /** @type {WebGLRenderingContext} */ 
        this.ctx = this.dom.getContext("2d");

// 캐릭터관련
        this.boy = new Boy(155,480);

//문제
        this.typing = new TypingInput(this.dom, "racing");
        this.problem = new Problem(this.typing);
        this.typing.onKey = () => {
            if (this.bgm.paused) this.bgm.play().catch(() => {});
        };
        this.typing.setActive(true);

        this.dlg = new Dialogue(this.minute, this.timeresult,this.problem.getScore,this.problem.tpsResult);
        

//내가 만든 이벤트
        this.problem.chapterEnd = this.chapterEndHnadler.bind(this);
        this.boy.chapterEnd = this.chapterEndHnadler.bind(this);

        this.dlg.onClick = this.dlgClickHandler.bind(this);


//이벤트
        this.dom.onclick = this.clickHandler.bind(this);

//시간관련
        //startTime
        this.stime = new Date();
        this.startTime = this.stime.getTime();
        
        //초 분
        this.timeresult = 0;
        this.minute = 0;

//게임정지
        this.pause = false;

//승리조건
        this.iswin = null;

//움직이기 위한 점수들
        this.tmpScore = 0;


    }

    run(){

        
        this.update();
        this.draw();


        //패배했을 때 조건
        if(this.boy.die){

            
            return;
            // 보이가 잡히면 게임 종료.
          }

        //게임 일시정지


        //승리했을 때 조건
        if(this.pause){
            this.bgm.pause();
            return;
        }


        setTimeout(() => {
            
            this.run();
        }, 17);


    } 


    draw(){
        

        this.ctx.drawImage(this.bg,0,0,1000,702);

        // ctx.font = "20px '굴림체'";
        //현재시간 출력

        this.ctx.fillText("경과시간 " + this.minute
         + "분 " + this.timeresult + "초", 10, 160);  
        
        this.problem.draw(this.ctx);



        this.dlg.draw(this.ctx);

        // -----------------------------
        this.boy.draw(this.ctx);
        Dinosaur.draw(this.ctx);

    }

    update(){

        //매번 인스턴스 다시 생성
        let ctime = new Date();
        let currentTime = ctime.getTime();
        let passtime = currentTime - this.startTime;

        this.timeresult = Math.floor(passtime /= 1000);

        //분 올리기용
        if(this.timeresult > 59){
            //시간 다시 받아오기
            //passtime 은 다시 0부터 됨
            this.stime = new Date();
            this.startTime = this.stime.getTime();
            
            this.minute ++;

        }

        this.problem.tps(this.minute ,this.timeresult);

        //승리여부 업데이트 받기
        this.iswin = this.problem.winLose;
        // console.log(this.problem.winLose);
        
        //dlg에 승리여부, 분,초,점수,tps 
        //보내주기
        this.dlg.update(this.iswin,this.minute, this.timeresult,this.problem.getScore,this.problem.tpsResult);


        //---------------------------------
      
        if (!this.pause) {
            const walk = this.problem.getScore - this.tmpScore;
            this.tmpScore = this.problem.getScore;
            this.boy.update(walk, 755 / this.problem.count);
            Dinosaur.update();
        }

    }

    //한문제 끝냈을 떄
    chapterEndHnadler(){
        this.dlg.show();
        this.pause = true;
        this.typing.setActive(false);
        this.bgm.pause();
    }

    //끝내고 메시지 떳을 때
    //클릭했을 때 조건들
    dlgClickHandler(id){

        //계속
        if(id == 1){
            this.dlg.unshow();

            //생성자에 있던 인스턴스와 이벤트핸들러 다시 정의해줌
            this.boy = new Boy(155,480);
            this.boy.chapterEnd = this.chapterEndHnadler.bind(this);
            
            //자리 바로잡기
            Dinosaur.x = 0 - 140;
            Dinosaur.y = 405;
            Dinosaur.victory = false;

            //다시 시간을 계산하기 위해서 다시 선언
            this.stime = new Date();
            this.startTime = this.stime.getTime();
            this.minute = 0;

            this.problem.startRound();
            this.tmpScore = 0;
            this.pause = false;
            this.typing.setActive(true);
            this.run();
        }

        //끝내기 (추가요망)
        else if (id == 2){
            window.location = "../mainUI/main.html";
        }
    }


    clickHandler(e){
        //멈춰있을 때만 작동되게끔 
        if (this.pause) {
            const bounds = this.dom.getBoundingClientRect();
            const x = (e.clientX - bounds.left) * this.dom.width / bounds.width;
            const y = (e.clientY - bounds.top) * this.dom.height / bounds.height;
            this.dlg.notifyClick(x, y);
        }
    }



}
