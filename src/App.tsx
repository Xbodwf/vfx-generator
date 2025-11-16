import { useState, useCallback } from 'react'
import { Level } from 'adofai'
import { VFXProcessor } from './VFXProcessor'
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  CircularProgress,
  Alert,
  useTheme,
  ThemeProvider,
  createTheme,
  CssBaseline,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  CloudUpload as CloudUploadIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
} from '@mui/icons-material'
import './App.css'

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<'vfxpro' | 'vfx'>('vfxpro')
  const [processing, setProcessing] = useState(false)
  const [status, setStatus] = useState<{
    type: 'info' | 'success' | 'error';
    message: string;
  } | null>(null)
  const [darkMode, setDarkMode] = useState(window.matchMedia('(prefers-color-scheme: dark)').matches)

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#646cff',
      },
      secondary: {
        main: '#535bf2',
      },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 100,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 16,
          },
        },
      },
    },
  })

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setStatus(null)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile.name.endsWith('.adofai')) {
        setFile(droppedFile)
        setStatus(null)
      } else {
        setStatus({
          type: 'error',
          message: '请选择.adofai文件',
        })
      }
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }, [])

  const processFile = useCallback(async () => {
    if (!file) return

    setProcessing(true)
    setStatus({
      type: 'info',
      message: '正在处理文件...',
    })

    try {
      // 读取文件内容
      const content = await file.text()
      
      // 创建Level实例
      const level = new Level(content)
      
      // 创建处理器
      const processor = new VFXProcessor(level, mode)
      
      // 处理关卡
      await processor.process()
      
      // 导出处理后的内容
      const output = processor.export(4)
      
      // 创建并下载文件
      const blob = new Blob([output], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${file.name.replace('.adofai', '')}_${mode}.adofai`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setStatus({
        type: 'success',
        message: '处理完成！',
      })
    } catch (error) {
      console.error(error)
      setStatus({
        type: 'error',
        message: '处理失败：' + (error as Error).message,
      })
    } finally {
      setProcessing(false)
    }
  }, [file, mode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              ADOFAI VFX处理工具
            </Typography>
            <Tooltip title={darkMode ? '切换亮色模式' : '切换暗色模式'}>
              <IconButton onClick={() => setDarkMode(!darkMode)} color="inherit">
                {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>
          </Box>

          <Paper
            variant="outlined"
            sx={{
              width: '100%',
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
              },
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              type="file"
              accept=".adofai"
              onChange={handleFileChange}
              id="file-input"
              style={{ display: 'none' }}
            />
            <label htmlFor="file-input">
              <Button
                component="span"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                sx={{ mb: 2 }}
              >
                选择文件
              </Button>
            </label>
            <Typography color="text.secondary">
              {file ? file.name : '或将ADOFAI文件拖放到此处'}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ width: '100%', p: 3 }}>
            <Typography variant="h6" gutterBottom>
              处理模式
            </Typography>
            <RadioGroup
              value={mode}
              onChange={(e) => setMode(e.target.value as 'vfxpro' | 'vfx')}
              sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', gap: 4 }}
            >
              <FormControlLabel
                value="vfxpro"
                control={<Radio />}
                label="VFXPro模式"
              />
              <FormControlLabel
                value="vfx"
                control={<Radio />}
                label="VFX模式"
              />
            </RadioGroup>
          </Paper>

          <Button
            variant="contained"
            onClick={processFile}
            disabled={!file || processing}
            sx={{
              minWidth: 200,
              height: 48,
            }}
          >
            {processing ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              '开始处理'
            )}
          </Button>

          {status && (
            <Alert
              severity={status.type}
              variant="filled"
              sx={{ width: '100%' }}
            >
              {status.message}
            </Alert>
          )}
        </Box>
      </Container>
    </ThemeProvider>
  )
}

export default App
