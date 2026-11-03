Sys.setenv(TB_SADI_DATA_DIR=normalizePath(".local-data",mustWork=FALSE))
shiny::runApp("shiny-app",host="127.0.0.1",port=3877,launch.browser=FALSE)
